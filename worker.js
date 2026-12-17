// Cloudflare Worker for tanvirshuvo.cv.
// Serves the built site from this GitHub repository's live branch,
// which the GitHub Action rebuilds on every push to main.
const SRC = 'https://raw.githubusercontent.com/tanvirahmedshuvo/tanvirshuvo.cv/live';
const TYPES = {
  html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8',
  json: 'application/json', txt: 'text/plain; charset=utf-8', xml: 'application/xml',
  webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif',
  svg: 'image/svg+xml', ico: 'image/x-icon', avif: 'image/avif',
  mp4: 'video/mp4', webm: 'video/webm', pdf: 'application/pdf',
  woff2: 'font/woff2', woff: 'font/woff',
};
const HIDDEN = new Set(['/worker.js', '/CNAME', '/README.md']);

// Security headers sent with every response.
// Scripts and styles may be inline because the static Next.js build uses inline bootstrap scripts;
// nothing else outside this site may run, except Cloudflare's own analytics beacon.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://cloudflareinsights.com",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');
const SECURITY = {
  'content-security-policy': CSP,
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  'cross-origin-opener-policy': 'same-origin',
  'cross-origin-resource-policy': 'same-origin',
};

async function notFound() {
  // The site's own "page not found" page, with a 404 status so search engines drop the address.
  const page = await fetch(SRC + '/404.html', { cf: { cacheEverything: true, cacheTtl: 3600 } });
  const body = page.ok ? page.body : 'Not found';
  const type = page.ok ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8';
  return new Response(body, { status: 404, headers: { 'content-type': type, 'cache-control': 'public, max-age=300', ...SECURITY } });
}

export default {
  async fetch(req) {
    const url = new URL(req.url);
    if (url.hostname.startsWith('www.')) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.toString(), 301);
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405, headers: { allow: 'GET, HEAD', ...SECURITY } });
    }

    let path;
    try { path = decodeURIComponent(url.pathname); } catch { return notFound(); }

    // One address per page, so search engines never see duplicates:
    // /videos -> /videos/ and /index.html or /videos/index.html -> the folder address.
    const last = url.pathname.split('/').pop();
    if (url.pathname.endsWith('/index.html')) {
      url.pathname = url.pathname.slice(0, -'index.html'.length);
      return Response.redirect(url.toString(), 301);
    }
    if (last && !last.includes('.')) {
      url.pathname += '/';
      return Response.redirect(url.toString(), 301);
    }

    if (path.endsWith('/')) path += 'index.html';
    else if (!path.split('/').pop().includes('.')) path += '/index.html';
    if (path.includes('..') || /\/\./.test(path) || HIDDEN.has(path)) return notFound();

    const ext = path.split('.').pop().toLowerCase();
    const type = TYPES[ext];
    if (!type) return notFound();

    // Built scripts and styles have content hashes in their names, so they never change.
    const immutable = path.startsWith('/_next/static/');
    const edgeTtl = immutable ? 31536000 : ext === 'html' || ext === 'txt' || ext === 'xml' ? 300 : 3600;
    const range = req.headers.get('range');
    const upstream = await fetch(SRC + path.split('/').map(encodeURIComponent).join('/'), {
      headers: range ? { range } : {},
      cf: range ? undefined : { cacheEverything: true, cacheTtl: edgeTtl },
    });
    if (upstream.status === 404) return notFound();
    if (!upstream.ok && upstream.status !== 206) {
      return new Response('Upstream error', { status: 502, headers: SECURITY });
    }

    const headers = new Headers({
      'content-type': type,
      'cache-control': immutable ? 'public, max-age=31536000, immutable'
        : ext === 'html' ? 'public, max-age=60' : 'public, max-age=86400',
      'accept-ranges': 'bytes',
      ...SECURITY,
    });
    for (const h of ['content-length', 'content-range', 'etag', 'last-modified']) {
      const v = upstream.headers.get(h);
      if (v) headers.set(h, v);
    }
    return new Response(req.method === 'HEAD' ? null : upstream.body, { status: upstream.status, headers });
  },
};
