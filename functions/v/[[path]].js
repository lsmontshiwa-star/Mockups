// Serves the films under /v/. Cloudflare Pages answers byte-range requests with the whole file,
// and Safari on iPhone will not play a film unless it gets the 206 part it asked for.
export async function onRequest({ request, env }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405 });
  const asset = await env.ASSETS.fetch(new Request(request.url));
  const headers = new Headers(asset.headers);
  headers.set('Access-Control-Allow-Origin', '*');
  headers.set('X-Robots-Tag', 'noindex');
  if (asset.status !== 200 || !/^video\//.test(headers.get('Content-Type') || '')) {
    return new Response(null, { status: 404, headers: { 'Access-Control-Allow-Origin': '*' } });
  }
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Cache-Control', 'public, max-age=604800');
  const head = request.method === 'HEAD';
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
  const ifRange = request.headers.get('If-Range');
  if (!range || (!range[1] && !range[2]) || (ifRange && ifRange !== headers.get('ETag'))) {
    return new Response(head ? null : asset.body, { headers });
  }
  const file = await asset.arrayBuffer();
  const size = file.byteLength;
  const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
  const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  if (start > end || start >= size) {
    headers.set('Content-Range', `bytes */${size}`);
    headers.delete('Content-Length');
    return new Response(null, { status: 416, headers });
  }
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  return new Response(head ? null : file.slice(start, end + 1), { status: 206, headers });
}
