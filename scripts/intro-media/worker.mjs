const pathPattern = /^\/gymindex-intro-v[0-9]+-(es|en|pt)\.(mp4|vtt|webp)$/;

const mediaWorker = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (!pathPattern.test(url.pathname)) return new Response(null, { status: 404 });
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
    }

    // Use a canonical key so query strings never duplicate cached copies.
    const key = new Request(url.origin + url.pathname);
    const range = request.headers.get('Range');
    const ifRange = request.headers.get('If-Range');
    if (request.method === 'GET' && range && !ifRange && url.pathname.endsWith('.mp4')) {
      const hit = await caches.default.match(new Request(key, { headers: { Range: range } }));
      if (hit?.status === 206) return hit;
    }
    let file = await caches.default.match(key);
    if (!file) {
      const asset = await env.ASSETS.fetch(key);
      if (!asset.ok) return new Response(null, { status: asset.status });
      const headers = new Headers(asset.headers);
      headers.set('Access-Control-Allow-Origin', '*');
      headers.set('X-Content-Type-Options', 'nosniff');
      headers.set('X-Robots-Tag', 'noindex');
      headers.set('Cache-Control', 'public, max-age=31536000, immutable');
      if (url.pathname.endsWith('.mp4')) {
        headers.set('Content-Type', 'video/mp4');
        headers.set('Accept-Ranges', 'bytes');
      }
      file = new Response(asset.body, { headers });
      ctx.waitUntil(caches.default.put(key, file.clone()));
    }

    if (request.method === 'HEAD') {
      return new Response(null, { headers: file.headers });
    }

    if (!range || !url.pathname.endsWith('.mp4') || (ifRange && ifRange !== file.headers.get('ETag'))) return file;

    // Safari requests the first two bytes even before reading the video metadata.
    const parts = /^bytes=(\d*)-(\d*)$/i.exec(range);
    if (!parts || (!parts[1] && !parts[2])) return file;
    const bytes = await file.arrayBuffer();
    const size = bytes.byteLength;
    const start = parts[1] ? Number(parts[1]) : Math.max(0, size - Number(parts[2]));
    const end = parts[1] && parts[2] ? Math.min(Number(parts[2]), size - 1) : size - 1;
    const headers = new Headers(file.headers);
    headers.delete('Content-Encoding');
    if (start >= size || start > end) {
      headers.set('Content-Range', `bytes */${size}`);
      headers.set('Content-Length', '0');
      return new Response(null, { status: 416, headers });
    }
    headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
    headers.set('Content-Length', String(end - start + 1));
    return new Response(bytes.slice(start, end + 1), { status: 206, headers });
  },
};

export default mediaWorker;
