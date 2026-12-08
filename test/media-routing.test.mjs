// Integration tests: run against the real `wrangler dev` routing layer.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import test from 'node:test';

const base = (process.env.MEDIA_TEST_BASE ?? 'http://127.0.0.1:3015').replace(/\/$/, '');
const videoPath = '/media/meshcore-history/new-england-mesh-2026.mp4';
const original = await readFile(new URL(`../static${videoPath}`, import.meta.url));
const get = (path, options = {}) => fetch(base + path, {
  ...options,
  signal: AbortSignal.timeout(20000),
});

async function expectRange(header, start, end) {
  const response = await get(videoPath, {headers: {Range: header}});
  assert.equal(response.status, 206, `${header} must return partial content`);
  assert.equal(response.headers.get('content-range'), `bytes ${start}-${end}/${original.length}`);
  assert.equal(response.headers.get('content-length'), String(end - start + 1));
  assert.equal(response.headers.get('accept-ranges'), 'bytes');
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), original.subarray(start, end + 1));
}

test('closed range returns exactly the requested original MP4 bytes', async () => {
  await expectRange('bytes=5000000-5001023', 5000000, 5001023);
});

test('native-player open-ended range reaches the actual end of the MP4', async () => {
  await expectRange('bytes=5000000-', 5000000, original.length - 1);
});

test('suffix range returns exactly the requested tail bytes', async () => {
  await expectRange('bytes=-1024', original.length - 1024, original.length - 1);
});

test('range beyond EOF returns 416 with the actual file size', async () => {
  const response = await get(videoPath, {headers: {Range: `bytes=${original.length}-`}});
  assert.equal(response.status, 416);
  assert.equal(response.headers.get('content-range'), `bytes */${original.length}`);
  assert.equal(response.headers.get('content-length'), '0');
  assert.equal((await response.arrayBuffer()).byteLength, 0);
});

test('a stale If-Range validator gets the full current file, never spliced bytes', async () => {
  const response = await get(videoPath, {headers: {Range: 'bytes=0-1023', 'If-Range': '"another-render"'}});
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-range'), null);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), original);
});

test('HEAD reports the full exact length without a body, ignoring GET-only Range', async () => {
  const response = await get(videoPath, {method: 'HEAD', headers: {Range: 'bytes=0-1'}});
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-length'), String(original.length));
  assert.equal(response.headers.get('accept-ranges'), 'bytes');
  assert.equal(response.headers.get('content-range'), null);
  assert.equal((await response.arrayBuffer()).byteLength, 0);
});

// Adjacent coverage; all requests cross the real Workers routing layer.
test('full download is byte-identical to the approved final export', async () => {
  const response = await get(videoPath);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'video/mp4');
  assert.equal(response.headers.get('content-length'), String(original.length));
  assert.equal(response.headers.get('content-range'), null);
  assert.equal(response.headers.get('accept-ranges'), 'bytes');
  const bytes = Buffer.from(await response.arrayBuffer());
  assert.deepEqual(bytes, original);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),
    '78cbb7ae71332bde969f0a21e7836f3f232eee93894b4d9ea11519eee4b40eda');
});

test('Safari-style first two bytes are a real partial response', async () => {
  await expectRange('bytes=0-1', 0, 1);
});

test('a range ending beyond EOF clamps to the real final byte', async () => {
  await expectRange(`bytes=5000000-${original.length + 1024}`, 5000000, original.length - 1);
});

test('an oversized suffix still returns the complete original representation', async () => {
  await expectRange(`bytes=-${original.length + 1024}`, 0, original.length - 1);
});

test('zero-length suffix is unsatisfiable', async () => {
  const response = await get(videoPath, {headers: {Range: 'bytes=-0'}});
  assert.equal(response.status, 416);
  assert.equal(response.headers.get('content-range'), `bytes */${original.length}`);
  assert.equal((await response.arrayBuffer()).byteLength, 0);
});

test('reversed range is rejected without returning incorrect bytes', async () => {
  const response = await get(videoPath, {headers: {Range: 'bytes=1024-1'}});
  assert.equal(response.status, 416);
  assert.equal((await response.arrayBuffer()).byteLength, 0);
});

for (const range of ['bytes=-', 'bytes=abc-def', 'bytes=0-1,5-6']) {
  test(`unsupported or malformed ${range} safely falls back to the whole file`, async () => {
    const response = await get(videoPath, {headers: {Range: range}});
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-range'), null);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), original);
  });
}

test('matching strong If-Range permits partial content', async () => {
  const head = await get(videoPath, {method: 'HEAD'});
  const etag = head.headers.get('etag');
  assert.ok(etag && !etag.startsWith('W/'));
  const response = await get(videoPath, {headers: {Range: 'bytes=0-1023', 'If-Range': etag}});
  assert.equal(response.status, 206);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), original.subarray(0, 1024));
});

test('a client validator cannot turn the binding fetch into an empty 304', async () => {
  const head = await get(videoPath, {method: 'HEAD'});
  const response = await get(videoPath, {headers: {
    Range: 'bytes=0-1023', 'If-None-Match': head.headers.get('etag'),
  }});
  assert.equal(response.status, 206);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), original.subarray(0, 1024));
});

test('read-only media endpoint rejects unsupported methods', async () => {
  const response = await get(videoPath, {method: 'POST'});
  assert.equal(response.status, 405);
  assert.equal(response.headers.get('allow'), 'GET, HEAD');
  assert.equal((await response.arrayBuffer()).byteLength, 0);
});

test('partial responses retain the existing static security headers', async () => {
  const response = await get(videoPath, {headers: {Range: 'bytes=0-1'}});
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('x-frame-options'), 'DENY');
  assert.equal(response.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
  assert.equal(response.headers.get('permissions-policy'), 'geolocation=(), microphone=(), camera=()');
  await response.arrayBuffer();
});

for (const path of ['/', '/meshcore-history/', '/docs/intro/']) {
  test(`existing static page still works at ${path}`, async () => {
    const response = await get(path);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /^text\/html/);
    const html = await response.text();
    assert.match(html, /New England Mesh/);
    if (path === '/meshcore-history/') {
      assert.match(html, /A Network Takes Shape/);
      assert.match(html, /all observed over time/);
      assert.match(html, /captured map snapshot/);
    }
  });
}

test('poster remains an unchanged ordinary static asset', async () => {
  const path = '/media/meshcore-history/opening-2026.png';
  const response = await get(path);
  assert.equal(response.status, 200);
  const source = await readFile(new URL(`../static${path}`, import.meta.url));
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), source);
});

test('existing region index remains byte-identical with its CORS policy', async () => {
  const path = '/regions/index.json';
  const response = await get(path);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('access-control-allow-origin'), '*');
  const source = await readFile(new URL(`../static${path}`, import.meta.url));
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), source);
});
