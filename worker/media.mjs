// Workers Static Assets do not implement Range. Only this short MP4 needs
// Worker-first routing; HTML, posters, styles, and region data stay static.
const VIDEO_PATH = '/media/meshcore-history/new-england-mesh-2026.mp4';

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== VIDEO_PATH) {
      return env.ASSETS.fetch(request);
    }
    if (!['GET', 'HEAD'].includes(request.method)) {
      return new Response(null, {status: 405, headers: {Allow: 'GET, HEAD'}});
    }

    // A fresh request prevents a client's Range/validators from producing an
    // incomplete body. Identity encoding keeps offsets tied to MP4 bytes.
    const asset = await env.ASSETS.fetch(new Request(request.url, {
      method: 'GET',
      headers: {'Accept-Encoding': 'identity'},
    }));
    if (asset.status !== 200) return asset;

    // This published file is about 6 MB. Do not generalize this in-memory
    // handler to large videos; use a range-capable media origin instead.
    const body = await asset.arrayBuffer();
    const size = body.byteLength;
    const headers = new Headers(asset.headers);
    headers.set('Accept-Ranges', 'bytes');
    headers.set('Content-Length', String(size));
    const range = request.headers.get('Range')?.trim().match(/^bytes=(\d*)-(\d*)$/i);
    const ifRange = request.headers.get('If-Range');
    // Only a matching strong ETag proves a safe resume. Unknown/date/weak
    // validators fall back to the complete current file.
    const sameVersion = !ifRange || (ifRange === headers.get('ETag') && !ifRange.startsWith('W/'));
    if (!range || (!range[1] && !range[2]) || !sameVersion || request.method === 'HEAD') {
      return new Response(request.method === 'HEAD' ? null : body, {status: 200, headers});
    }

    const suffix = range[1] === '';
    const start = suffix ? Math.max(0, size - Number(range[2])) : Number(range[1]);
    const end = suffix || range[2] === '' ? size - 1 : Math.min(Number(range[2]), size - 1);
    if (!Number.isSafeInteger(start) || start >= size || end < start) {
      headers.set('Content-Range', `bytes */${size}`);
      headers.set('Content-Length', '0');
      return new Response(null, {status: 416, headers});
    }
    headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
    headers.set('Content-Length', String(end - start + 1));
    return new Response(body.slice(start, end + 1), {status: 206, headers});
  },
};
