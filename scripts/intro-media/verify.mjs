import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const server = new URL(process.argv[2] ?? 'http://127.0.0.1:8789');
const directory = resolve('intro-media');
const get = (path, options) => fetch(new URL(path, server), {
  ...options, redirect: 'error', signal: AbortSignal.timeout(15000),
});

async function verifyAsset(path, type) {
  const response = await get('/' + path, { headers: { Origin: 'https://gymindex.app' } });
  assert.equal(response.status, 200, path);
  assert.equal(response.headers.get('content-type')?.split(';')[0], type, path);
  assert.equal(response.headers.get('access-control-allow-origin'), '*', path);
  assert.match(response.headers.get('cache-control') ?? '', /max-age=31536000, immutable/, path);
  assert.equal(response.headers.has('x-vercel-id'), false, path);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), readFileSync(resolve(directory, path)), path);
}

for (const locale of ['es', 'en', 'pt']) {
  const name = 'gymindex-intro-v4-' + locale;
  for (const [ext, type] of Object.entries({ mp4: 'video/mp4', vtt: 'text/vtt', webp: 'image/webp' })) {
    await verifyAsset(`${name}.${ext}`, type);
    await verifyAsset(`gymindex-intro-v2-${locale}.${ext}`, type);
  }

  await verifyAsset(`gymindex-intro-v3-${locale}.mp4`, 'video/mp4');
  const activeVideo = `${name}.mp4`;
  const path = '/' + activeVideo;
  const original = readFileSync(resolve(directory, activeVideo));
  for (const [range, start, end] of [
    ['bytes=0-1', 0, 1],
    ['bytes=128-255', 128, 255],
    ['bytes=-64', original.length - 64, original.length - 1],
    [`bytes=${original.length - 37}-`, original.length - 37, original.length - 1],
  ]) {
    const response = await get(path, { headers: { Range: range, Origin: 'https://gymindex.app' } });
    assert.equal(response.status, 206, range);
    assert.equal(response.headers.get('access-control-allow-origin'), '*');
    assert.equal(response.headers.get('content-range'), `bytes ${start}-${end}/${original.length}`);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), original.subarray(start, end + 1));
  }
  const head = await get(path, { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(head.headers.get('content-length'), String(original.length));
  assert.equal((await head.arrayBuffer()).byteLength, 0);
  const pastEnd = await get(path, { headers: { Range: `bytes=${original.length}-`, 'If-Range': head.headers.get('etag') } });
  assert.equal(pastEnd.status, 416);
  assert.equal(pastEnd.headers.get('content-range'), `bytes */${original.length}`);
  await pastEnd.body?.cancel();
}

const missing = await get('/gymindex-intro-v4-fr.mp4');
assert.equal(missing.status, 404);
const write = await get('/gymindex-intro-v4-es.mp4', { method: 'POST' });
assert.equal(write.status, 405);

const sportClips = readdirSync(resolve(directory, 'sports')).filter(name => name.endsWith('.webp'));
for (const name of sportClips) await verifyAsset('sports/' + name, 'image/webp');
console.log(`Verified ${21 + sportClips.length} assets, twelve range responses, HEAD, 416, 404 and 405 on ${server.origin}.`);
