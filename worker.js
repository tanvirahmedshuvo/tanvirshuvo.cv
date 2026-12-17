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

// ---- The thank-you email the sender gets: dark, like the site, with a video-editor timeline ----
const IMG = `${SITE}/email`;
const LINKS = {
  upwork: 'https://www.upwork.com/freelancers/~0115d6568a6e19110a',
  linkedin: 'https://www.linkedin.com/in/shuvo-2b5046200',
};
function thankYouHtml({ first, msgHtml, kinds }) {
  const F = "font-family:Inter,'Segoe UI',Arial,Helvetica,sans-serif";
  const D = "font-family:Antonio,'Arial Narrow','Helvetica Neue',Arial,sans-serif";
  const M = "font-family:'JetBrains Mono',Menlo,Consolas,'Courier New',monospace";
  const chip = k => `<span style="${F};display:inline-block;margin:0 6px 6px 0;padding:5px 11px;border:1px solid #3a3a42;border-radius:999px;font-size:12px;color:#e8e8ec">${esc(k)}</span>`;
  const step = (n, t, sub, on) => `<td width="33%" valign="top" style="padding:0 4px">
      <div style="height:6px;border-radius:3px;background:${on ? '#ff3b2f' : '#2a2a30'}"></div>
      <div style="${M};font-size:11px;letter-spacing:1px;color:${on ? '#ff3b2f' : '#7a7a82'};padding-top:10px">${n}</div>
      <div style="${F};font-size:15px;font-weight:700;color:#ffffff;padding-top:2px">${t}</div>
      <div style="${F};font-size:13px;line-height:1.45;color:#a3a3ab;padding-top:3px">${sub}</div></td>`;
  const work = (img, title, sub) => `<td width="50%" valign="top" style="padding:0 6px">
      <a href="${SITE}/videos/" style="text-decoration:none"><img src="${IMG}/${img}" width="258" alt="${title}: ${sub}" style="display:block;width:100%;max-width:258px;height:auto;border:0;border-radius:12px"></a>
      <div style="${F};font-size:13px;color:#a3a3ab;padding-top:8px">${sub}</div></td>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><title>Thank you, ${esc(first)}!</title>
<style>@media (max-width:620px){.px{padding-left:20px!important;padding-right:20px!important}.stack td{display:block!important;width:100%!important;padding:0 0 16px!important}.h1{font-size:34px!important}}</style></head>
<body style="margin:0;padding:0;background:#08080a" bgcolor="#08080a">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">I've received your message and I'll get back to you shortly.&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#08080a" style="background:#08080a"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px">

<tr><td style="padding:0 4px 14px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
  <td style="${D};font-size:20px;letter-spacing:1px;color:#ffffff;font-weight:700">TANVIR<span style="color:#ff3b2f">.</span></td>
  <td align="right" style="${M};font-size:11px;letter-spacing:1.5px;color:#7a7a82">MOTION DESIGNER &amp; VIDEO EDITOR</td></tr></table></td></tr>

<tr><td bgcolor="#141417" style="background:#141417;border:1px solid #26262c;border-radius:20px;overflow:hidden">
<a href="${SITE}/" style="text-decoration:none"><img src="${IMG}/thanks-header-v1.jpg" width="600" alt="Thank you. I'll get back to you shortly." style="display:block;width:100%;max-width:600px;height:auto;border:0;border-radius:20px 20px 0 0"></a>

<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
<tr><td class="px" style="padding:34px 40px 6px">
  <div style="${M};font-size:12px;letter-spacing:2px;color:#ff3b2f">&#9679; SCENE 01 &middot; MESSAGE RECEIVED</div>
  <h1 class="h1" style="margin:12px 0 0;${D};font-size:42px;line-height:1.08;font-weight:700;color:#ffffff;text-transform:uppercase">Hi ${esc(first)}, your message just landed on my timeline.</h1>
  <p style="margin:18px 0 0;${F};font-size:16px;line-height:1.65;color:#d6d6db">Thank you for reaching out! I've received your message and <b style="color:#ffffff">I'll get back to you shortly</b>, usually within 24 hours, with ideas, a timeline and a quote.</p>
</td></tr>

<tr><td class="px" style="padding:30px 36px 4px">
  <div style="${M};font-size:11px;letter-spacing:2px;color:#7a7a82;padding:0 4px 12px">WHAT HAPPENS NEXT</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="stack"><tr>
    ${step('00:00 &middot; NOW', 'Received', 'Your brief is safely in my inbox.', true)}
    ${step('00:24 &middot; NEXT', 'Review', 'I go through your idea, goals and references.', false)}
    ${step('00:48 &middot; THEN', 'Reply', 'You get ideas, a timeline and a clear quote.', false)}
  </tr></table>
</td></tr>

<tr><td class="px" style="padding:30px 40px 6px">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#0d0d10" style="background:#0d0d10;border:1px solid #2a2a30;border-radius:14px">
  <tr><td style="padding:18px 20px 0">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
      <td style="${M};font-size:11px;letter-spacing:2px;color:#7a7a82">YOUR BRIEF</td>
      <td align="right" style="${M};font-size:11px;color:#ff3b2f">&#9679; REC</td></tr></table>
  </td></tr>
  ${kinds.length ? `<tr><td style="padding:12px 20px 0">${kinds.map(chip).join('')}</td></tr>` : ''}
  <tr><td style="padding:12px 20px 20px;${F};font-size:15px;line-height:1.6;color:#e8e8ec;border-left:3px solid #ff3b2f;word-break:break-word;overflow-wrap:anywhere">${msgHtml}</td></tr>
  </table>
</td></tr>

<tr><td class="px" style="padding:34px 34px 0">
  <div style="${M};font-size:11px;letter-spacing:2px;color:#7a7a82;padding:0 6px 12px">WHILE YOU WAIT, PRESS PLAY</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="stack"><tr>
    ${work('work-proofwp-v1.jpg', 'ProofWP', 'SaaS launch &middot; motion graphics')}
    ${work('work-reelwp-v1.jpg', 'ReelWP', 'Product promo &middot; UI animation')}
  </tr></table>
</td></tr>

<tr><td align="center" style="padding:26px 40px 8px">
  <a href="${SITE}/videos/" style="display:inline-block;background:#ff3b2f;color:#ffffff;${F};font-size:15px;font-weight:700;text-decoration:none;padding:14px 28px;border-radius:999px">Watch all my work &rarr;</a>
</td></tr>

<tr><td class="px" style="padding:30px 40px 34px">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-top:1px solid #26262c"><tr>
    <td width="72" valign="middle" style="padding-top:24px"><img src="${IMG}/avatar-v1.jpg" width="60" height="60" alt="Md Tanvir Ahmed Shuvo" style="display:block;border:0;border-radius:50%"></td>
    <td valign="middle" style="padding-top:24px">
      <div style="${F};font-size:13px;color:#a3a3ab">Talk soon,</div>
      <div style="${D};font-size:22px;font-weight:700;color:#ffffff;text-transform:uppercase;letter-spacing:.5px">Md Tanvir Ahmed Shuvo</div>
      <div style="${F};font-size:13px;color:#a3a3ab">Motion Designer &amp; Video Editor &middot; Dhaka, Bangladesh</div>
    </td></tr></table>
</td></tr>
</table>
</td></tr>

<tr><td align="center" style="padding:22px 10px 6px;${F};font-size:13px">
  <a href="${SITE}/" style="color:#ffffff;text-decoration:none">Portfolio</a> <span style="color:#3a3a42">&nbsp;/&nbsp;</span>
  <a href="${LINKS.upwork}" style="color:#ffffff;text-decoration:none">Upwork</a> <span style="color:#3a3a42">&nbsp;/&nbsp;</span>
  <a href="${LINKS.linkedin}" style="color:#ffffff;text-decoration:none">LinkedIn</a>
</td></tr>
<tr><td align="center" style="padding:6px 20px 0;${F};font-size:12px;line-height:1.6;color:#6a6a72">You're getting this because you sent a message at tanvirshuvo.cv.<br>Just reply to this email to reach me directly.</td></tr>
</table></td></tr></table></body></html>`;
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
  const message = clean(d.message, 1500);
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
<div style="background:#0d0d10;border:1px solid #2a2a30;border-radius:12px;padding:16px;color:#e8e8ec;word-break:break-word;overflow-wrap:anywhere">${msgHtml}</div>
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
      text: `Hi ${first},\n\nThank you for reaching out! I've received your message and I'll get back to you shortly.\n\nHere's a copy of what you sent:\n\n${message}\n\nWhile you wait, you can watch my latest work: https://tanvirshuvo.cv/videos/\n\nBest,\nMd Tanvir Ahmed Shuvo\nMotion Designer & Video Editor\nhttps://tanvirshuvo.cv`,
      html: thankYouHtml({ first, msgHtml, kinds: kind }),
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
    // Pictures used inside emails are loaded by mail apps on other sites.
    if (path.startsWith('/email/')) headers.set('cross-origin-resource-policy', 'cross-origin');
    for (const h of ['content-length', 'content-range', 'etag', 'last-modified']) {
      const v = upstream.headers.get(h);
      if (v) headers.set(h, v);
    }
    return new Response(req.method === 'HEAD' ? null : upstream.body, { status: upstream.status, headers });
  },
};
