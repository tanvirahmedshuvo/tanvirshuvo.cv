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

// ---- Contact form: POST /api/contact ----
const OWNER = 'tanvir.ahmed96421@gmail.com';
const SENDER = 'service@tanvirshuvo.cv';
const SITE = 'https://tanvirshuvo.cv';
const KINDS = new Set(['Video ad', 'Motion graphics', 'SaaS / product promo', 'Video editing', 'Reels', 'Something else']);

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...SECURITY } });
}
const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (v, max) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').trim().slice(0, max) : '');

// At most 5 messages per visitor per hour, counted in the edge cache.
async function overLimit(ip) {
  const key = new Request(`${SITE}/__ratelimit/contact/${encodeURIComponent(ip)}`);
  const cache = caches.default;
  const hit = await cache.match(key);
  const n = hit ? Number(await hit.text()) || 0 : 0;
  if (n >= 5) return true;
  await cache.put(key, new Response(String(n + 1), { headers: { 'cache-control': 'max-age=3600' } }));
  return false;
}

function emailShell(title, bodyHtml) {
  return `<!doctype html><html><body style="margin:0;background:#0a0a0c;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#e8e8ec">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:560px;background:#141417;border:1px solid #2a2a30;border-radius:16px" cellspacing="0" cellpadding="0">
<tr><td style="padding:28px 28px 8px"><div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#ff3b2f">tanvirshuvo.cv</div>
<h1 style="margin:10px 0 0;font-size:24px;line-height:1.25;color:#fff">${title}</h1></td></tr>
<tr><td style="padding:12px 28px 28px;font-size:15px;line-height:1.6;color:#d6d6db">${bodyHtml}</td></tr>
</table><p style="font-size:12px;color:#7a7a82;margin:16px 0 0">Md Tanvir Ahmed Shuvo · Motion Designer &amp; Video Editor · Dhaka, Bangladesh</p>
</td></tr></table></body></html>`;
}

// The thank-you email: Resend if a key is saved, otherwise Cloudflare's send_email binding.
async function sendReply(env, { to, subject, text, html }) {
  if (env.RESEND_API_KEY) {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: `Md Tanvir Ahmed Shuvo <${SENDER}>`, to: [to], reply_to: OWNER, subject, text, html }),
    });
    if (!r.ok) throw new Error(`Resend ${r.status}: ${(await r.text()).slice(0, 300)}`);
    return;
  }
  await env.EMAIL.send({
    from: { email: SENDER, name: 'Md Tanvir Ahmed Shuvo' },
    to,
    replyTo: { email: OWNER, name: 'Md Tanvir Ahmed Shuvo' },
    subject, text, html,
  });
}

async function contact(req, env) {
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);
  const origin = req.headers.get('origin');
  if (origin && origin !== SITE) return json({ ok: false, error: 'Not allowed' }, 403);
  if (!(req.headers.get('content-type') || '').includes('application/json')) return json({ ok: false, error: 'Bad request' }, 415);
  const raw = await req.text();
  if (raw.length > 12000) return json({ ok: false, error: 'Message is too long.' }, 413);
  let d;
  try { d = JSON.parse(raw); } catch { return json({ ok: false, error: 'Bad request' }, 400); }

  // Bots: a hidden field people never fill, and forms sent faster than a person can type.
  if (d.website || Number(d.elapsed) < 2500) return json({ ok: true });

  const name = clean(d.name, 80).replace(/\n/g, ' ');
  const email = clean(d.email, 120);
  const message = clean(d.message, 4000);
  const kind = Array.isArray(d.kind) ? d.kind.filter(k => KINDS.has(k)).slice(0, 6) : [];
  if (!name) return json({ ok: false, error: 'Please add your name.' }, 400);
  if (!/^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i.test(email)) return json({ ok: false, error: 'Please check your email address.' }, 400);
  if (message.length < 10) return json({ ok: false, error: 'Please tell me a little more about the project.' }, 400);

  const ip = req.headers.get('cf-connecting-ip') || 'unknown';
  if (await overLimit(ip)) return json({ ok: false, error: 'Too many messages. Please try again in an hour, or email me directly.' }, 429);

  const country = req.cf?.country || '';
  const kindText = kind.length ? kind.join(', ') : 'Not specified';
  const msgHtml = esc(message).replace(/\n/g, '<br>');

  // 1. To Tanvir. Reply goes straight to the sender.
  try {
    await env.EMAIL.send({
      from: { email: SENDER, name: 'Portfolio contact form' },
      to: OWNER,
      replyTo: { email, name },
      subject: `New project inquiry from ${name}`,
      text: `New message from your portfolio\n\nName: ${name}\nEmail: ${email}\nNeeds: ${kindText}\nCountry: ${country}\n\n${message}\n\nReply to this email to answer ${name} directly.`,
      html: emailShell(`New project inquiry from ${esc(name)}`,
        `<p style="margin:0 0 14px"><b style="color:#fff">Email:</b> <a style="color:#fff" href="mailto:${esc(email)}">${esc(email)}</a><br>
<b style="color:#fff">Needs:</b> ${esc(kindText)}<br><b style="color:#fff">Country:</b> ${esc(country)}</p>
<div style="background:#0d0d10;border:1px solid #2a2a30;border-radius:12px;padding:16px;color:#e8e8ec">${msgHtml}</div>
<p style="margin:16px 0 0;color:#9a9aa2">Press Reply to answer ${esc(name)} directly.</p>`),
    });
  } catch (e) {
    console.error('owner email failed', e && e.message);
    return json({ ok: false, error: 'Sorry, the message could not be sent. Please email me directly.' }, 502);
  }

  // 2. Thank-you copy to the sender, from Tanvir's address.
  // Sent through Resend when its key is saved as the Worker secret RESEND_API_KEY
  // (Cloudflare's own sending reaches verified addresses only); otherwise through Cloudflare.
  let autoReply = true;
  try {
    const first = name.split(' ')[0];
    await sendReply(env, {
      to: email,
      subject: `Thank you, ${first}! I'll get back to you shortly`,
      text: `Hi ${first},\n\nThank you for reaching out! I've received your message and I'll get back to you shortly.\n\nHere's a copy of what you sent:\n\n${message}\n\nBest,\nMd Tanvir Ahmed Shuvo\nMotion Designer & Video Editor\nhttps://tanvirshuvo.cv`,
      html: emailShell(`Thank you, ${esc(first)}!`,
        `<p style="margin:0 0 14px">Thank you for reaching out! I've received your message and <b style="color:#fff">I'll get back to you shortly</b>. Meanwhile, you can watch my latest work at <a style="color:#fff" href="${SITE}/videos/">tanvirshuvo.cv/videos</a>.</p>
<p style="margin:0 0 8px;color:#9a9aa2">Your message:</p>
<div style="background:#0d0d10;border:1px solid #2a2a30;border-radius:12px;padding:16px;color:#e8e8ec">${msgHtml}</div>
<p style="margin:18px 0 0">Best,<br><b style="color:#fff">Md Tanvir Ahmed Shuvo</b><br>Motion Designer &amp; Video Editor</p>`),
    });
  } catch (e) {
    autoReply = false;
    console.error('auto-reply failed', e && e.message);
  }
  return json({ ok: true, autoReply });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.hostname.startsWith('www.')) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === '/api/contact') return contact(req, env);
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
