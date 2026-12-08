# History video delivery

Cloudflare Workers Static Assets [does not serve HTTP byte ranges](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/#range-requests). The small `media.mjs` Worker supplies them for the history MP4, which allows native video controls to seek and meets Safari's server-side range requirement. The player and video bytes are unchanged.

`wrangler.jsonc` sends only `/media/meshcore-history/new-england-mesh-2026.mp4` through the Worker. All other pages, posters, styles, and region data keep ordinary static-asset delivery. Only requests to the MP4 use the Worker request quota; this does not enable site-wide Workers Caching.

The handler supports closed, open-ended, and suffix single ranges; correct `206`/`416` lengths; `HEAD`; and strong-ETag `If-Range`. Unrecognized/multipart ranges and unverifiable `If-Range` values receive the complete current file. It copies the asset's existing response and cache-policy headers. It never forwards a client's conditional headers into the asset-binding fetch.

This is deliberately limited to the published short video (about 6 MB). It buffers that file to calculate exact offsets. Do not broaden this handler to long videos or heavy media traffic; use a range-capable media origin for that.

## Real-routing regression tests

Build staging and start Cloudflare's actual local runtime:

```sh
npm run build:staging
npx wrangler dev --env staging --local --ip 127.0.0.1 --port 3015 --inspector-port 0
```

In another terminal:

```sh
npm run test:media
```

The tests compare responses with the real approved MP4, exercise byte ranges and validators, and check unrelated pages, the poster, security headers, and region data through the routing layer. They do not mock `ASSETS` or claim physical Safari/iPhone playback. To check an authorized hosted staging deployment, set `MEDIA_TEST_BASE=https://staging.newenglandme.sh` for the test command.

Use the existing deployment scripts and environment separation. A staging change does not authorize a production deployment.
