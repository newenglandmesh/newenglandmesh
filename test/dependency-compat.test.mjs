import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {test} from 'node:test';
import {createServer} from 'node:http';
import {once} from 'node:events';

const load = createRequire(import.meta.url);
const {packages} = load('../package-lock.json');

// Remove each override once all parents accept the patched line natively.
test('every parser and WebSocket consumer resolves the patched module', () => {
  for (const [name, version] of Object.entries(load('../package.json').overrides)) {
    if (!['domutils', 'css-what', 'parse5', 'postcss-selector-parser', 'websocket-driver'].includes(name)) continue;
    if (name === 'domutils') {
      assert.equal(load('../node_modules/domutils-patched/package.json').version, '4.1.2');
      assert.equal(load(name).find, load('domutils-patched').find);
    } else {
      assert.equal(load(`../node_modules/${name}/package.json`).version, version);
    }
    for (const [path, pkg] of Object.entries(packages)) {
      if (!pkg.dependencies?.[name]) continue;
      const from = createRequire(resolve(path, 'package.json'));
      assert.equal(from.resolve(name), load.resolve(name), path);
      assert.ok(from(name));
    }
  }
});

test('HTML, nested selectors and SVG styles survive optimization', async () => {
  const $ = load('cheerio').load('<section><p class="a">A &amp; B</p></section>');
  assert.equal($('section > p.a:first-child').text(), 'A & B');
  const {raw} = await import('hast-util-raw');
  assert.equal(raw({type:'root', children:[{type:'raw', value:'<strong>Mesh</strong>'}]}).children[0].tagName, 'strong');
  const {data} = load('svgo').optimize(`<svg xmlns="http://www.w3.org/2000/svg"><style>path.line{stroke:red}</style><defs><linearGradient id="g"><stop stop-color="blue"/></linearGradient></defs><path class="line" fill="url(#g)" d="M0 0L5 5Z"/></svg>`);
  assert.match(data, /linearGradient/);
  assert.match(data, /stroke(?:="red"|:red)/);
  assert.match(new (load('pretty-error'))().render(new Error('Mesh')), /Mesh/);
});

test('SockJS echoes over a real loopback WebSocket', {timeout:5000}, async t => {
  const server = createServer();
  const sock = load('sockjs').createServer({log() {}});
  sock.on('connection', client => client.on('data', msg => client.write(msg)));
  sock.installHandlers(server, {prefix:'/echo'});
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const client = new (load('ws'))(`ws://127.0.0.1:${server.address().port}/echo/websocket`);
  t.after(() => client.terminate());
  await once(client, 'open');
  client.send('Mesh');
  assert.equal(String((await once(client, 'message'))[0]), 'Mesh');
});
