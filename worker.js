// Cloudflare Worker for tanvirahmedshuvo.com.
// Serves the built site from this GitHub repository's live branch,
// which the GitHub Action rebuilds on every push to main.
const SRC = 'https://raw.githubusercontent.com/tanvirahmedshuvo/tanvirshuvo.cv/live';
const TYPES = {
  html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8',
  json: 'application/json', txt: 'text/plain; charset=utf-8', xml: 'application/xml',
  webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif',
  svg: 'image/svg+xml', ico: 'image/x-icon', avif: 'image/avif',
  mp4: 'video/mp4', webm: 'video/webm', mp3: 'audio/mpeg', pdf: 'application/pdf',
  woff2: 'font/woff2', woff: 'font/woff',
};
const HIDDEN = new Set(['/worker.js', '/CNAME', '/README.md']);

// Security headers sent with every response.
// Scripts and styles may be inline because the static Next.js build uses inline bootstrap scripts;
// nothing else outside this site may run, except Cloudflare's own analytics beacon.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com https://*.googletagmanager.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com",
  "media-src 'self' blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://cloudflareinsights.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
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
  const page = await fetch(SRC + '/404.html', { cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 3600, '400-599': 0 } } });
  const body = page.ok ? page.body : 'Not found';
  const type = page.ok ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8';
  return new Response(body, { status: 404, headers: { 'content-type': type, 'cache-control': 'public, max-age=300', ...SECURITY } });
}

// ---- Contact form: POST /api/contact ----
const OWNER = 'tanvir.ahmed96421@gmail.com';
const SENDER = 'service@tanvirahmedshuvo.com';
const SITE = 'https://tanvirahmedshuvo.com';
// The site moved from tanvirshuvo.cv; forms are still accepted from both domains.
const ORIGINS = new Set([SITE, 'https://tanvirshuvo.cv']);
const KINDS = new Set(['Video ad', 'Motion graphics', 'SaaS / product promo', 'YouTube / long video', 'Video editing', 'Reels', 'Something else']);

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...SECURITY } });
}
const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (v, max) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').trim().slice(0, max) : '');

// At most 5 messages per visitor per hour, counted in the edge cache.
async function overLimit(ip, bucket = 'contact', max = 5) {
  const key = new Request(`${SITE}/__ratelimit/${bucket}/${encodeURIComponent(ip)}`);
  const cache = caches.default;
  const hit = await cache.match(key);
  const n = hit ? Number(await hit.text()) || 0 : 0;
  if (n >= max) return true;
  await cache.put(key, new Response(String(n + 1), { headers: { 'cache-control': 'max-age=3600' } }));
  return false;
}

function emailShell(title, bodyHtml) {
  return `<!doctype html><html><body style="margin:0;background:#0a0a0c;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#e8e8ec">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:560px;background:#141417;border:1px solid #2a2a30;border-radius:16px" cellspacing="0" cellpadding="0">
<tr><td style="padding:28px 28px 8px"><div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#e8112d">tanvirahmedshuvo.com</div>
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
      <div style="height:6px;border-radius:3px;background:${on ? '#e8112d' : '#2a2a30'}"></div>
      <div style="${M};font-size:11px;letter-spacing:1px;color:${on ? '#e8112d' : '#7a7a82'};padding-top:10px">${n}</div>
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
  <td style="${D};font-size:20px;letter-spacing:1px;color:#ffffff;font-weight:700">TANVIR<span style="color:#e8112d">.</span></td>
  <td align="right" style="${M};font-size:11px;letter-spacing:1.5px;color:#7a7a82">MOTION DESIGNER &amp; VIDEO EDITOR</td></tr></table></td></tr>

<tr><td bgcolor="#141417" style="background:#141417;border:1px solid #26262c;border-radius:20px;overflow:hidden">
<a href="${SITE}/" style="text-decoration:none"><img src="${IMG}/thanks-header-v1.jpg" width="600" alt="Thank you. I'll get back to you shortly." style="display:block;width:100%;max-width:600px;height:auto;border:0;border-radius:20px 20px 0 0"></a>

<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
<tr><td class="px" style="padding:34px 40px 6px">
  <div style="${M};font-size:12px;letter-spacing:2px;color:#e8112d">&#9679; SCENE 01 &middot; MESSAGE RECEIVED</div>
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
      <td align="right" style="${M};font-size:11px;color:#e8112d">&#9679; REC</td></tr></table>
  </td></tr>
  ${kinds.length ? `<tr><td style="padding:12px 20px 0">${kinds.map(chip).join('')}</td></tr>` : ''}
  <tr><td style="padding:12px 20px 20px;${F};font-size:15px;line-height:1.6;color:#e8e8ec;border-left:3px solid #e8112d;word-break:break-word;overflow-wrap:anywhere">${msgHtml}</td></tr>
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
  <a href="${SITE}/videos/" style="display:inline-block;background:#e8112d;color:#ffffff;${F};font-size:15px;font-weight:700;text-decoration:none;padding:14px 28px;border-radius:999px">Watch all my work &rarr;</a>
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
<tr><td align="center" style="padding:6px 20px 0;${F};font-size:12px;line-height:1.6;color:#6a6a72">You're getting this because you sent a message at tanvirahmedshuvo.com.<br>Just reply to this email to reach me directly.</td></tr>
</table></td></tr></table></body></html>`;
}

// The thank-you email: Resend if a key is saved, otherwise Cloudflare's send_email binding.
async function sendReply(env, { to, subject, text, html, headers }) {
  if (env.RESEND_API_KEY) {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: `Md Tanvir Ahmed Shuvo <${SENDER}>`, to: [to], reply_to: OWNER, subject, text, html, ...(headers ? { headers } : {}) }),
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
  if (!sameSite(req)) return json({ ok: false, error: 'Not allowed' }, 403);
  if (!(req.headers.get('content-type') || '').includes('application/json')) return json({ ok: false, error: 'Bad request' }, 415);
  const raw = await req.text();
  if (raw.length > 12000) return json({ ok: false, error: 'Message is too long.' }, 413);
  let d;
  try { d = JSON.parse(raw); } catch { d = null; }
  if (!d || typeof d !== 'object') return json({ ok: false, error: 'Bad request' }, 400);

  // Bots: a hidden field people never fill, and forms sent faster than a person can type.
  if (d.website || Number(d.elapsed) < 2500) return json({ ok: true });

  const name = clean(d.name, 80).replace(/\n/g, ' ');
  const email = clean(d.email, 120);
  const message = clean(d.message, 1500);
  const kind = Array.isArray(d.kind) ? d.kind.filter(k => KINDS.has(k)).slice(0, 7) : [];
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
  // One address gets at most 3 of these an hour, so the form can't be used to flood someone else's inbox.
  let autoReply = true;
  try {
    if (await overLimit(email.toLowerCase(), 'reply', 3)) return json({ ok: true, autoReply: false });
    const first = name.split(' ')[0];
    await sendReply(env, {
      to: email,
      subject: `Thank you, ${first}! I'll get back to you shortly`,
      text: `Hi ${first},\n\nThank you for reaching out! I've received your message and I'll get back to you shortly.\n\nHere's a copy of what you sent:\n\n${message}\n\nWhile you wait, you can watch my latest work: https://tanvirahmedshuvo.com/videos/\n\nBest,\nMd Tanvir Ahmed Shuvo\nMotion Designer & Video Editor\nhttps://tanvirahmedshuvo.com`,
      html: thankYouHtml({ first, msgHtml, kinds: kind }),
    });
  } catch (e) {
    autoReply = false;
    console.error('auto-reply failed', e && e.message);
  }
  return json({ ok: true, autoReply });
}

// ---- Newsletter: POST /api/subscribe, GET/POST /api/unsubscribe ----
// Subscribers are saved as contacts in Resend (Audience), so Tanvir can send
// newsletters from the Resend dashboard (Broadcasts). Tanvir also gets an email for each new subscriber,
// so the list is never lost even if Resend refuses the save.
const EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i;

async function resendApi(env, method, path, body) {
  const r = await fetch('https://api.resend.com' + path, {
    method,
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  return { ok: r.ok, status: r.status, text };
}

// Save or re-subscribe a contact. Returns '' on success, or the reason it failed.
async function saveContact(env, email) {
  if (!env.RESEND_API_KEY) return 'no Resend key';
  const made = await resendApi(env, 'POST', '/contacts', { email, unsubscribed: false });
  if (made.ok) return '';
  // Already on the list (perhaps unsubscribed earlier): subscribe again.
  const upd = await resendApi(env, 'PATCH', `/contacts/${encodeURIComponent(email)}`, { unsubscribed: false });
  if (upd.ok) return '';
  return `Resend ${made.status}: ${made.text.slice(0, 200)}`;
}

// Signatures for links and the sign-in cookie. Without the secret nothing is signed or accepted:
// falling back to a public value would let anyone make a valid link.
async function hmac(env, purpose, msg) {
  if (!env.RESEND_API_KEY) throw new Error('signing secret is missing');
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(purpose + env.RESEND_API_KEY),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(msg));
  return [...new Uint8Array(mac)].slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join('');
}
// Compares two secrets in the same time whether they nearly match or not.
async function same(a, b) {
  const hash = async v => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)));
  const [x, y] = await Promise.all([hash(a), hash(b)]);
  return x.reduce((d, v, i) => d | (v ^ y[i]), 0) === 0;
}

// Unsubscribe links carry a signature, so nobody can unsubscribe someone else.
async function signEmail(env, email) {
  return hmac(env, 'unsub:', email.toLowerCase());
}
async function unsubUrl(env, email) {
  return `${SITE}/api/unsubscribe?e=${encodeURIComponent(email)}&t=${await signEmail(env, email)}`;
}

function welcomeHtml(unsub) {
  const F = "font-family:Inter,'Segoe UI',Arial,Helvetica,sans-serif";
  const D = "font-family:Antonio,'Arial Narrow','Helvetica Neue',Arial,sans-serif";
  const M = "font-family:'JetBrains Mono',Menlo,Consolas,'Courier New',monospace";
  const item = (n, t, sub) => `<tr><td valign="top" width="54" style="${M};font-size:12px;letter-spacing:1px;color:#e8112d;padding:14px 0 0">${n}</td>
    <td style="padding:14px 0 0;border-bottom:1px solid #26262c"><div style="${F};font-size:15px;font-weight:700;color:#fff">${t}</div>
    <div style="${F};font-size:14px;line-height:1.5;color:#a3a3ab;padding:3px 0 14px">${sub}</div></td></tr>`;
  const work = (img, title, sub) => `<td width="50%" valign="top" style="padding:0 6px">
      <a href="${SITE}/videos/" style="text-decoration:none"><img src="${IMG}/${img}" width="258" alt="${title}: ${sub}" style="display:block;width:100%;max-width:258px;height:auto;border:0;border-radius:12px"></a>
      <div style="${F};font-size:13px;color:#a3a3ab;padding-top:8px">${sub}</div></td>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><title>You're on the list</title>
<style>@media (max-width:620px){.px{padding-left:20px!important;padding-right:20px!important}.stack td{display:block!important;width:100%!important;padding:0 0 16px!important}.h1{font-size:34px!important}}</style></head>
<body style="margin:0;padding:0;background:#08080a" bgcolor="#08080a">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">Thanks for subscribing. New reels, motion pieces and behind-the-scenes, a few times a month at most.&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#08080a" style="background:#08080a"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px">
<tr><td style="padding:0 4px 14px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
  <td style="${D};font-size:20px;letter-spacing:1px;color:#ffffff;font-weight:700">TANVIR<span style="color:#e8112d">.</span></td>
  <td align="right" style="${M};font-size:11px;letter-spacing:1.5px;color:#7a7a82">THE CUT &middot; NEWSLETTER</td></tr></table></td></tr>
<tr><td bgcolor="#141417" style="background:#141417;border:1px solid #26262c;border-radius:20px;overflow:hidden">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
<tr><td class="px" style="padding:38px 40px 6px">
  <div style="${M};font-size:12px;letter-spacing:2px;color:#e8112d">&#9679; SUBSCRIBED &middot; WELCOME ABOARD</div>
  <h1 class="h1" style="margin:12px 0 0;${D};font-size:44px;line-height:1.05;font-weight:700;color:#ffffff;text-transform:uppercase">You're on the list. Welcome to the cut.</h1>
  <p style="margin:18px 0 0;${F};font-size:16px;line-height:1.65;color:#d6d6db">Thanks for subscribing! I'm Tanvir, a motion designer and video editor from Dhaka. A few times a month at most, I'll send you:</p>
</td></tr>
<tr><td class="px" style="padding:8px 40px 0"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
  ${item('01', 'Fresh work', 'New reels, promos and motion pieces, the moment they are out.')}
  ${item('02', 'Behind the edit', 'How a video was planned, cut and animated.')}
  ${item('03', 'Open slots', 'When I can take new projects, so you can book first.')}
</table></td></tr>
<tr><td class="px" style="padding:30px 34px 0">
  <div style="${M};font-size:11px;letter-spacing:2px;color:#7a7a82;padding:0 6px 12px">START HERE</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="stack"><tr>
    ${work('work-proofwp-v1.jpg', 'ProofWP', 'SaaS launch &middot; motion graphics')}
    ${work('work-reelwp-v1.jpg', 'ReelWP', 'Product promo &middot; UI animation')}
  </tr></table>
</td></tr>
<tr><td align="center" style="padding:26px 40px 34px">
  <a href="${SITE}/videos/" style="display:inline-block;background:#e8112d;color:#ffffff;${F};font-size:15px;font-weight:700;text-decoration:none;padding:14px 28px;border-radius:999px">Watch all my work &rarr;</a>
  <p style="margin:18px 0 0;${F};font-size:14px;line-height:1.6;color:#a3a3ab">Have a project in mind? Just reply to this email.</p>
</td></tr>
</table></td></tr>
<tr><td align="center" style="padding:22px 10px 6px;${F};font-size:13px">
  <a href="${SITE}/" style="color:#ffffff;text-decoration:none">Portfolio</a> <span style="color:#3a3a42">&nbsp;/&nbsp;</span>
  <a href="${LINKS.upwork}" style="color:#ffffff;text-decoration:none">Upwork</a> <span style="color:#3a3a42">&nbsp;/&nbsp;</span>
  <a href="${LINKS.linkedin}" style="color:#ffffff;text-decoration:none">LinkedIn</a>
</td></tr>
<tr><td align="center" style="padding:6px 20px 0;${F};font-size:12px;line-height:1.6;color:#6a6a72">You're getting this because you subscribed at tanvirahmedshuvo.com.<br>
<a href="${esc(unsub)}" style="color:#9a9aa2">Unsubscribe</a> any time with one click.</td></tr>
</table></td></tr></table></body></html>`;
}

async function subscribe(req, env) {
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);
  if (!sameSite(req)) return json({ ok: false, error: 'Not allowed' }, 403);
  if (!(req.headers.get('content-type') || '').includes('application/json')) return json({ ok: false, error: 'Bad request' }, 415);
  const raw = await req.text();
  if (raw.length > 2000) return json({ ok: false, error: 'Bad request' }, 413);
  let d;
  try { d = JSON.parse(raw); } catch { d = null; }
  if (!d || typeof d !== 'object') return json({ ok: false, error: 'Bad request' }, 400);
  if (d.website || Number(d.elapsed) < 1500) return json({ ok: true });

  const email = clean(d.email, 120).toLowerCase();
  if (!EMAIL_RE.test(email)) return json({ ok: false, error: 'Please check your email address.' }, 400);
  const ip = req.headers.get('cf-connecting-ip') || 'unknown';
  if (await overLimit(ip, 'subscribe')) return json({ ok: false, error: 'Too many tries. Please try again in an hour.' }, 429);

  const problem = await saveContact(env, email);
  if (problem) console.error('subscribe: contact not saved', problem);

  // Tanvir hears about every new subscriber.
  let told = true;
  try {
    await env.EMAIL.send({
      from: { email: SENDER, name: 'Portfolio newsletter' },
      to: OWNER,
      subject: `New newsletter subscriber: ${email}`,
      text: `${email} subscribed to your newsletter at tanvirahmedshuvo.com.\nCountry: ${req.cf?.country || ''}\n${problem ? `\nNote: it was NOT saved to your Resend contacts (${problem}). Add it there by hand.` : '\nSaved to your Resend contacts.'}`,
      html: emailShell('New newsletter subscriber',
        `<p style="margin:0 0 12px"><b style="color:#fff">${esc(email)}</b> subscribed at tanvirahmedshuvo.com.<br><b style="color:#fff">Country:</b> ${esc(req.cf?.country || '')}</p>
<p style="margin:0;color:${problem ? '#ff6b78' : '#9a9aa2'}">${problem ? `Not saved to your Resend contacts (${esc(problem)}). Add it there by hand.` : 'Saved to your Resend contacts.'}</p>`),
    });
  } catch (e) {
    told = false;
    console.error('subscribe: owner email failed', e && e.message);
  }
  if (problem && !told) return json({ ok: false, error: 'Sorry, that did not work. Please try again later.' }, 502);

  // Welcome email, with a one-click unsubscribe.
  try {
    if (await overLimit(email, 'welcome', 2)) return json({ ok: true });
    const unsub = await unsubUrl(env, email);
    await sendReply(env, {
      to: email,
      subject: "You're on the list! Welcome to the cut",
      text: `Thanks for subscribing!\n\nI'm Tanvir, a motion designer and video editor from Dhaka. A few times a month at most, I'll send you new reels and motion pieces, behind-the-edit notes, and news when I have open slots for projects.\n\nStart here: ${SITE}/videos/\n\nHave a project in mind? Just reply to this email.\n\nMd Tanvir Ahmed Shuvo\n${SITE}\n\nUnsubscribe: ${unsub}`,
      html: welcomeHtml(unsub),
      headers: { 'List-Unsubscribe': `<${unsub}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
    });
  } catch (e) {
    console.error('subscribe: welcome email failed', e && e.message);
  }
  return json({ ok: true });
}

function plainPage(title, body, status = 200) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${title} · Tanvir</title></head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#08080a;color:#e8e8ec;font:16px/1.6 Inter,'Segoe UI',Arial,sans-serif;padding:24px;box-sizing:border-box">
<main style="max-width:460px;text-align:center"><div style="font:700 22px Antonio,'Arial Narrow',Arial,sans-serif;letter-spacing:1px">TANVIR<span style="color:#e8112d">.</span></div>
<h1 style="font:700 34px/1.1 Antonio,'Arial Narrow',Arial,sans-serif;text-transform:uppercase;margin:28px 0 12px">${title}</h1>${body}</main></body></html>`;
  return new Response(html, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', ...SECURITY } });
}

async function unsubscribe(req, env) {
  const url = new URL(req.url);
  const email = (url.searchParams.get('e') || '').toLowerCase();
  const t = url.searchParams.get('t') || '';
  if (!EMAIL_RE.test(email) || !await same(t, await signEmail(env, email))) {
    return plainPage('Link not valid', `<p style="color:#a3a3ab">This unsubscribe link is broken or out of date. Email <a style="color:#fff" href="mailto:${OWNER}">${OWNER}</a> and I'll take you off the list.</p>`, 400);
  }
  // Opening the link only asks; the button (or a mail app's one-click unsubscribe) does it.
  // Mail scanners open links, so a plain visit must never unsubscribe anyone.
  if (req.method === 'GET' || req.method === 'HEAD') {
    return plainPage('Unsubscribe?', `<p style="color:#a3a3ab">Stop newsletter emails to <b style="color:#fff">${esc(email)}</b>?</p>
<form method="post" action="${esc(url.pathname + url.search)}"><button style="margin-top:14px;font:700 15px Inter,Arial,sans-serif;color:#fff;background:#e8112d;border:0;border-radius:999px;padding:14px 28px;cursor:pointer">Yes, unsubscribe me</button></form>
<p style="margin-top:22px"><a style="color:#a3a3ab" href="${SITE}/">No, take me to the portfolio</a></p>`);
  }
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: SECURITY });
  let ok = false;
  if (env.RESEND_API_KEY) {
    const r = await resendApi(env, 'PATCH', `/contacts/${encodeURIComponent(email)}`, { unsubscribed: true });
    ok = r.ok || r.status === 404;
    if (!r.ok) console.error('unsubscribe failed', r.status, r.text.slice(0, 200));
  }
  try {
    await env.EMAIL.send({
      from: { email: SENDER, name: 'Portfolio newsletter' }, to: OWNER,
      subject: `Newsletter unsubscribe: ${email}`,
      text: `${email} unsubscribed from your newsletter.${ok ? '' : ' Resend could not be updated: mark them unsubscribed there by hand.'}`,
    });
    ok = true;
  } catch (e) { console.error('unsubscribe: owner email failed', e && e.message); }
  if (!ok) return plainPage('Something went wrong', `<p style="color:#a3a3ab">Please try again, or email <a style="color:#fff" href="mailto:${OWNER}">${OWNER}</a>.</p>`, 502);
  return plainPage("You're unsubscribed", `<p style="color:#a3a3ab">You won't get newsletter emails from me any more. Sorry to see you go!</p><p style="margin-top:22px"><a style="color:#fff" href="${SITE}/">Back to the portfolio &rarr;</a></p>`);
}

// ---- Client reviews: POST /api/review, GET /api/reviews, approve/remove links for Tanvir ----
// A review is stored as pending in the REVIEWS KV store and emailed to Tanvir with Approve and Delete
// buttons. Only reviews he approves are listed on the site.
const PUBLIC_REVIEW = r => ({ id: r.id, name: r.name, role: r.role, kind: r.kind, rating: r.rating, text: r.text, date: r.date });

const sign = (env, msg) => hmac(env, 'review:', msg);
async function approvedReviews(env) {
  return (await env.REVIEWS.get('approved', 'json')) || [];
}

async function listReviews(env) {
  const list = env.REVIEWS ? (await approvedReviews(env)).map(PUBLIC_REVIEW) : [];
  return new Response(JSON.stringify({ ok: true, reviews: list }), {
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=60', ...SECURITY },
  });
}

async function submitReview(req, env) {
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);
  if (!sameSite(req)) return json({ ok: false, error: 'Not allowed' }, 403);
  if (!(req.headers.get('content-type') || '').includes('application/json')) return json({ ok: false, error: 'Bad request' }, 415);
  if (!env.REVIEWS) return json({ ok: false, error: 'Reviews are not open yet.' }, 503);
  const raw = await req.text();
  if (raw.length > 6000) return json({ ok: false, error: 'Review is too long.' }, 413);
  let d;
  try { d = JSON.parse(raw); } catch { d = null; }
  if (!d || typeof d !== 'object') return json({ ok: false, error: 'Bad request' }, 400);
  if (d.website || Number(d.elapsed) < 4000) return json({ ok: true });

  const name = clean(d.name, 60).replace(/\n/g, ' ');
  const role = clean(d.role, 80).replace(/\n/g, ' ');
  const email = clean(d.email, 120).toLowerCase();
  const text = clean(d.text, 600).replace(/\n{3,}/g, '\n\n');
  const kind = KINDS.has(d.kind) ? d.kind : '';
  const rating = Math.round(Number(d.rating));
  if (!name) return json({ ok: false, error: 'Please add your name.' }, 400);
  if (!EMAIL_RE.test(email)) return json({ ok: false, error: 'Please check your email address.' }, 400);
  if (!(rating >= 1 && rating <= 5)) return json({ ok: false, error: 'Please choose a star rating.' }, 400);
  if (text.length < 20) return json({ ok: false, error: 'Please write a little more (at least 20 characters).' }, 400);
  if (d.consent !== true) return json({ ok: false, error: 'Please tick the box to let me show your review.' }, 400);
  const ip = req.headers.get('cf-connecting-ip') || 'unknown';
  if (await overLimit(ip, 'review')) return json({ ok: false, error: 'Too many reviews from here. Please try again in an hour.' }, 429);

  const id = crypto.randomUUID().slice(0, 12);
  const date = new Date().toISOString().slice(0, 10);
  const review = { id, name, role, email, kind, rating, text, date, country: req.cf?.country || '' };
  await env.REVIEWS.put('p:' + id, JSON.stringify(review), { expirationTtl: 60 * 60 * 24 * 60 });

  const t = await sign(env, 'approve:' + id);
  const tr = await sign(env, 'remove:' + id);
  const approve = `${SITE}/api/review/approve?id=${id}&t=${t}`;
  const remove = `${SITE}/api/review/remove?id=${id}&t=${tr}`;
  const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);
  try {
    await env.EMAIL.send({
      from: { email: SENDER, name: 'Portfolio reviews' },
      to: OWNER,
      replyTo: { email, name },
      subject: `New ${rating}-star review from ${name}: approve it?`,
      text: `New review on tanvirahmedshuvo.com (not public yet)\n\n${stars}\n${name}${role ? ', ' + role : ''}\nEmail: ${email}\nProject: ${kind || 'Not given'}\nCountry: ${review.country}\n\n"${text}"\n\nApprove (show on the site): ${approve}\nDelete: ${remove}`,
      html: emailShell(`New ${rating}-star review from ${esc(name)}`,
        `<p style="margin:0 0 6px;font-size:22px;letter-spacing:2px;color:#e8112d">${stars}</p>
<p style="margin:0 0 14px"><b style="color:#fff">${esc(name)}</b>${role ? ' · ' + esc(role) : ''}<br>
<b style="color:#fff">Email:</b> ${esc(email)} <span style="color:#7a7a82">(never shown)</span><br>
<b style="color:#fff">Project:</b> ${esc(kind || 'Not given')} · <b style="color:#fff">Country:</b> ${esc(review.country)}</p>
<div style="background:#0d0d10;border:1px solid #2a2a30;border-left:3px solid #e8112d;border-radius:12px;padding:16px;color:#e8e8ec;word-break:break-word;overflow-wrap:anywhere">${esc(text).replace(/\n/g, '<br>')}</div>
<p style="margin:18px 0 0">It is <b style="color:#fff">not public yet</b>. Check it really is from your client, then:</p>
<p style="margin:14px 0 0"><a href="${approve}" style="display:inline-block;background:#e8112d;color:#fff;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:999px">Approve &amp; show on site</a>
&nbsp; <a href="${remove}" style="display:inline-block;color:#d6d6db;text-decoration:none;padding:12px 18px;border:1px solid #3a3a42;border-radius:999px">Delete</a></p>
<p style="margin:14px 0 0;color:#7a7a82;font-size:13px">Pending reviews are kept for 60 days. Reply to this email to write to ${esc(name)}.</p>`),
    });
  } catch (e) {
    console.error('review: owner email failed', e && e.message);
    await env.REVIEWS.delete('p:' + id);
    return json({ ok: false, error: 'Sorry, the review could not be sent. Please try again later.' }, 502);
  }
  try {
    const first = name.split(' ')[0];
    await sendReply(env, {
      to: email,
      subject: `Thank you for the review, ${first}!`,
      text: `Hi ${first},\n\nThank you so much for taking the time to review my work. It really means a lot. Your review will appear on tanvirahmedshuvo.com once I've checked it.\n\nIf you ever need another video, just reply to this email.\n\nMd Tanvir Ahmed Shuvo\nMotion Designer & Video Editor\n${SITE}`,
      html: emailShell(`Thank you, ${esc(first)}!`,
        `<p style="margin:0 0 12px">Thank you so much for taking the time to review my work. It really means a lot.</p>
<p style="margin:0 0 12px">Your review will appear on <a style="color:#fff" href="${SITE}/reviews/">tanvirahmedshuvo.com/reviews</a> once I've checked it.</p>
<p style="margin:0">If you ever need another video, just reply to this email.<br><br>Md Tanvir Ahmed Shuvo</p>`),
    });
  } catch (e) {
    console.error('review: thank-you email failed', e && e.message);
  }
  return json({ ok: true });
}

// Approve / delete links from Tanvir's email. Opening the link shows a button; the button does it,
// so mail scanners that open links change nothing.
async function moderateReview(req, env, action) {
  const url = new URL(req.url);
  const id = (url.searchParams.get('id') || '').replace(/[^a-z0-9-]/gi, '').slice(0, 40);
  const t = url.searchParams.get('t') || '';
  if (!env.REVIEWS || !id || !await same(t, await sign(env, action + ':' + id))) return plainPage('Link not valid', '<p style="color:#a3a3ab">This link is broken or out of date.</p>', 400);
  const pending = await env.REVIEWS.get('p:' + id, 'json');
  const list = await approvedReviews(env);
  const live = list.find(r => r.id === id);
  const review = pending || live;
  if (!review) return plainPage('Already handled', '<p style="color:#a3a3ab">This review was already deleted, or it expired.</p>');
  const card = `<div style="text-align:left;background:#141417;border:1px solid #26262c;border-radius:14px;padding:16px 18px;margin:18px 0">
<div style="color:#e8112d;letter-spacing:2px">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</div>
<p style="margin:8px 0;color:#e8e8ec">${esc(review.text).replace(/\n/g, '<br>')}</p><div style="color:#a3a3ab;font-size:14px">${esc(review.name)}${review.role ? ' · ' + esc(review.role) : ''}</div></div>`;
  if (req.method === 'GET' || req.method === 'HEAD') {
    if (action === 'approve' && live) return plainPage('Already on the site', `${card}<p><a style="color:#fff" href="${SITE}/reviews/">See it on the site &rarr;</a></p>`);
    const verb = action === 'approve' ? 'Show this review on your site?' : (live ? 'Remove this review from your site?' : 'Delete this review?');
    const btn = action === 'approve' ? 'Yes, approve it' : 'Yes, delete it';
    return plainPage(verb, `${card}<form method="post" action="${esc(url.pathname + url.search)}"><button style="font:700 15px Inter,Arial,sans-serif;color:#fff;background:#e8112d;border:0;border-radius:999px;padding:14px 28px;cursor:pointer">${btn}</button></form>`);
  }
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: SECURITY });
  if (action === 'approve') {
    if (!live) {
      const { email, country, ...pub } = review;
      list.unshift(pub);
      await env.REVIEWS.put('approved', JSON.stringify(list.slice(0, 200)));
      await env.REVIEWS.put('mail:' + id, JSON.stringify({ email, country }));
    }
    await env.REVIEWS.delete('p:' + id);
    return plainPage('Approved', `${card}<p style="color:#a3a3ab">It's live now (the site may take a minute to show it).</p><p><a style="color:#fff" href="${SITE}/reviews/">See it on the site &rarr;</a></p>`);
  }
  if (live) await env.REVIEWS.put('approved', JSON.stringify(list.filter(r => r.id !== id)));
  await env.REVIEWS.delete('p:' + id);
  return plainPage('Deleted', '<p style="color:#a3a3ab">The review is gone from your site.</p>');
}

// ---- Stories: work updates Tanvir posts from /stories-admin/ ----
// Everything lives in the STORIES KV store:
//   list        the published stories, newest first (shown on the site)
//   d:<id>      an upload in progress (kept 1 day)
//   m:<id>:<n>  the photo or video, in parts of up to 20 MB (KV values can be at most 25 MB)
//   p:<id>      a small poster picture for the round thumbnail
// Only Tanvir can post: /stories-admin/ emails him a sign-in link (no password), and the link sets
// a signed cookie for 30 days. Every change also has to come from this site (Origin check).
const CHUNK = 20 * 1024 * 1024;
const STORY_TYPES = {
  'image/jpeg': 'image', 'image/webp': 'image', 'image/png': 'image',
  'video/mp4': 'video', 'video/quicktime': 'video', 'video/webm': 'video',
};
const MAX_STORY = { image: 12 * 1024 * 1024, video: 95 * 1024 * 1024 };
const MAX_STORIES = 40;
const STORY_COOKIE = 'story_admin';
const PUBLIC_STORY = s => ({ id: s.id, type: s.type, mime: s.mime, size: s.size, w: s.w, h: s.h, dur: s.dur, caption: s.caption, link: s.link, date: s.date, poster: !!s.poster, v: s.v || 1 });

const storyList = async env => (await env.STORIES.get('list', 'json')) || [];
const cleanId = v => (v || '').replace(/[^a-z0-9]/gi, '').slice(0, 32);
const sameSite = req => { const o = req.headers.get('origin'); return !!o && ORIGINS.has(o); };

async function storyAdmin(req, env) {
  const m = (req.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + STORY_COOKIE + '=(\\d+)\\.([a-f0-9]+)'));
  if (!m) return false;
  const exp = Number(m[1]);
  return exp > Date.now() && await same(m[2], await sign(env, 'story-admin:' + exp));
}
const needAdmin = () => json({ ok: false, error: 'Please sign in again.' }, 401);

async function stories(req, env, url) {
  const path = url.pathname;
  if (!env.STORIES) return json({ ok: false, error: 'Stories are not set up yet.' }, 503);

  // ----- public -----
  if (path === '/api/stories' && (req.method === 'GET' || req.method === 'HEAD')) {
    const list = (await storyList(env)).map(PUBLIC_STORY);
    return new Response(JSON.stringify({ ok: true, stories: list }), {
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-cache', ...SECURITY },
    });
  }
  const media = path.match(/^\/api\/stories\/(media|poster)\/([a-z0-9]+)$/i);
  if (media && (req.method === 'GET' || req.method === 'HEAD')) return storyMedia(req, env, media[1], cleanId(media[2]));

  // ----- sign in -----
  if (path === '/api/stories/me') return json({ ok: true, admin: await storyAdmin(req, env) });
  if (path === '/api/stories/login' && req.method === 'POST') {
    if (!sameSite(req)) return json({ ok: false, error: 'Not allowed' }, 403);
    const ip = req.headers.get('cf-connecting-ip') || 'x';
    if (await overLimit(ip, 'story-login') || await env.STORIES.get('login-sent')) {
      return json({ ok: false, error: 'A link was sent a moment ago. Check your inbox, or try again in a minute.' }, 429);
    }
    await env.STORIES.put('login-sent', '1', { expirationTtl: 60 });
    const exp = Date.now() + 30 * 60 * 1000;
    const link = `${SITE}/api/stories/auth?e=${exp}&t=${await sign(env, 'story-login:' + exp)}`;
    try {
      await env.EMAIL.send({
        from: { email: SENDER, name: 'Portfolio stories' },
        to: OWNER,
        subject: 'Your sign-in link for posting stories',
        text: `Open this link to sign in and post stories on tanvirahmedshuvo.com:\n\n${link}\n\nIt works for 30 minutes. If you did not ask for it, ignore this email: nobody can sign in without it.`,
        html: emailShell('Sign in to post stories',
          `<p style="margin:0 0 16px">Tap the button to sign in on this device. You stay signed in for 30 days.</p>
<p style="margin:0 0 16px"><a href="${link}" style="display:inline-block;background:#e8112d;color:#fff;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:999px">Sign in &amp; post stories</a></p>
<p style="margin:0;color:#7a7a82;font-size:13px">The link works for 30 minutes. If you did not ask for it, ignore this email: nobody can sign in without it.</p>`),
      });
    } catch (e) {
      console.error('stories: login email failed', e && e.message);
      return json({ ok: false, error: 'The email could not be sent. Please try again later.' }, 502);
    }
    return json({ ok: true });
  }
  if (path === '/api/stories/auth') {
    const e = Number(url.searchParams.get('e')) || 0, t = url.searchParams.get('t') || '';
    const valid = e > Date.now() && await same(t, await sign(env, 'story-login:' + e));
    if (!valid) return plainPage('Link not valid', '<p style="color:#a3a3ab">This sign-in link is out of date. Ask for a new one on the stories page.</p>', 400);
    // Opening the link only shows a button, so mail scanners that open links do not sign anyone in.
    if (req.method !== 'POST') {
      return plainPage('Sign in', `<p style="color:#a3a3ab">Sign in on this device to post and delete stories.</p>
<form method="post"><button style="margin-top:18px;background:#e8112d;color:#fff;border:0;border-radius:999px;padding:14px 26px;font:700 16px Inter,Arial,sans-serif;cursor:pointer">Sign in</button></form>`);
    }
    if (!sameSite(req)) return plainPage('Not allowed', '', 403);
    const exp = Date.now() + 30 * 24 * 3600 * 1000;
    const cookie = `${STORY_COOKIE}=${exp}.${await sign(env, 'story-admin:' + exp)}; Path=/api/stories; Max-Age=${30 * 24 * 3600}; HttpOnly; Secure; SameSite=Strict`;
    return new Response(null, { status: 303, headers: { location: '/stories-admin/', 'set-cookie': cookie, 'cache-control': 'no-store', ...SECURITY } });
  }
  if (path === '/api/stories/logout' && req.method === 'POST') {
    if (!sameSite(req)) return json({ ok: false, error: 'Not allowed' }, 403);
    return new Response(JSON.stringify({ ok: true }), { headers: { 'content-type': 'application/json', 'set-cookie': `${STORY_COOKIE}=; Path=/api/stories; Max-Age=0; HttpOnly; Secure; SameSite=Strict`, ...SECURITY } });
  }

  // ----- posting (Tanvir only) -----
  if (req.method !== 'POST' && req.method !== 'PUT') return json({ ok: false, error: 'Not found' }, 404);
  if (!sameSite(req)) return json({ ok: false, error: 'Not allowed' }, 403);
  if (!await storyAdmin(req, env)) return needAdmin();

  if (path === '/api/stories/new') {
    let b; try { b = await req.json(); } catch { return json({ ok: false, error: 'Bad request' }, 400); }
    const type = STORY_TYPES[b.mime];
    const size = Math.floor(Number(b.size) || 0);
    if (!type) return json({ ok: false, error: 'Use a JPG, PNG or WebP photo, or an MP4, MOV or WebM video.' }, 400);
    if (size <= 0 || size > MAX_STORY[type]) return json({ ok: false, error: type === 'video' ? 'The video is too big: keep it under 95 MB (about 1 minute).' : 'The photo is too big.' }, 400);
    let link = clean(b.link, 300);
    if (link && !/^https:\/\/[^\s<>"]+$/i.test(link)) return json({ ok: false, error: 'The link must start with https://' }, 400);
    const id = Date.now().toString(36) + [...crypto.getRandomValues(new Uint8Array(5))].map(x => x.toString(16).padStart(2, '0')).join('');
    const draft = {
      id, type, mime: b.mime, size, chunks: Math.ceil(size / CHUNK),
      w: Math.min(8000, Math.max(0, Math.round(Number(b.w) || 0))), h: Math.min(8000, Math.max(0, Math.round(Number(b.h) || 0))),
      dur: type === 'video' ? Math.min(600, Math.max(0, Number(b.dur) || 0)) : 0,
      caption: clean(b.caption, 220), link,
    };
    await env.STORIES.put('d:' + id, JSON.stringify(draft), { expirationTtl: 24 * 3600 });
    return json({ ok: true, id, chunk: CHUNK, chunks: draft.chunks });
  }
  if (path === '/api/stories/upload' || path === '/api/stories/poster') {
    const id = cleanId(url.searchParams.get('id'));
    const draft = id && await env.STORIES.get('d:' + id, 'json');
    if (!draft) return json({ ok: false, error: 'This upload has expired. Please start again.' }, 404);
    const body = await req.arrayBuffer();
    if (path === '/api/stories/poster') {
      if (!body.byteLength || body.byteLength > 600 * 1024) return json({ ok: false, error: 'Poster too big' }, 400);
      await env.STORIES.put('p:' + id, body);
      draft.poster = true;
      await env.STORIES.put('d:' + id, JSON.stringify(draft), { expirationTtl: 24 * 3600 });
      return json({ ok: true });
    }
    const n = Math.floor(Number(url.searchParams.get('n')));
    if (!(n >= 0 && n < draft.chunks)) return json({ ok: false, error: 'Bad part' }, 400);
    const want = n < draft.chunks - 1 ? CHUNK : draft.size - CHUNK * (draft.chunks - 1);
    if (body.byteLength !== want) return json({ ok: false, error: 'Part size does not match' }, 400);
    await env.STORIES.put(`m:${id}:${n}`, body);
    return json({ ok: true });
  }
  if (path === '/api/stories/publish') {
    let b; try { b = await req.json(); } catch { return json({ ok: false, error: 'Bad request' }, 400); }
    const id = cleanId(b.id);
    const draft = id && await env.STORIES.get('d:' + id, 'json');
    if (!draft) return json({ ok: false, error: 'This upload has expired. Please start again.' }, 404);
    const parts = await env.STORIES.list({ prefix: `m:${id}:` });
    if (parts.keys.length !== draft.chunks) return json({ ok: false, error: 'The upload is not complete. Please try again.' }, 400);
    const story = { ...draft, date: new Date().toISOString() };
    const list = [story, ...(await storyList(env))];
    const kept = list.slice(0, MAX_STORIES);
    await env.STORIES.put('list', JSON.stringify(kept));
    await env.STORIES.delete('d:' + id);
    for (const old of list.slice(MAX_STORIES)) await removeStoryFiles(env, old);
    return json({ ok: true, story: PUBLIC_STORY(story) });
  }
  if (path === '/api/stories/delete') {
    let b; try { b = await req.json(); } catch { return json({ ok: false, error: 'Bad request' }, 400); }
    const id = cleanId(b.id);
    const list = await storyList(env);
    const story = list.find(s => s.id === id);
    if (!story) return json({ ok: false, error: 'That story is already gone.' }, 404);
    await env.STORIES.put('list', JSON.stringify(list.filter(s => s.id !== id)));
    await removeStoryFiles(env, story);
    return json({ ok: true });
  }
  if (path === '/api/stories/edit') {
    let b; try { b = await req.json(); } catch { return json({ ok: false, error: 'Bad request' }, 400); }
    const id = cleanId(b.id);
    const link = clean(b.link, 300);
    if (link && !/^https:\/\/[^\s<>"]+$/i.test(link)) return json({ ok: false, error: 'The link must start with https://' }, 400);
    const list = await storyList(env);
    const story = list.find(s => s.id === id);
    if (!story) return json({ ok: false, error: 'That story is gone.' }, 404);
    story.caption = clean(b.caption, 220); story.link = link;
    await env.STORIES.put('list', JSON.stringify(list));
    return json({ ok: true, story: PUBLIC_STORY(story) });
  }
  return json({ ok: false, error: 'Not found' }, 404);
}

async function removeStoryFiles(env, s) {
  for (let n = 0; n < (s.chunks || 1); n++) await env.STORIES.delete(`m:${s.id}:${n}`);
  await env.STORIES.delete('p:' + s.id);
}

// Serves a story's photo, video or poster. Videos support byte ranges (Safari needs them).
async function storyMedia(req, env, kind, id) {
  const list = await storyList(env);
  const s = id && list.find(x => x.id === id);
  if (!s) return notFound();
  const base = { 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff', ...SECURITY };
  if (kind === 'poster') {
    const buf = s.poster && await env.STORIES.get('p:' + id, { type: 'arrayBuffer', cacheTtl: 86400 });
    if (!buf) return notFound();
    return new Response(req.method === 'HEAD' ? null : buf, { headers: { 'content-type': 'image/jpeg', 'content-length': String(buf.byteLength), ...base } });
  }
  const total = s.size;
  const part = n => env.STORIES.get(`m:${id}:${n}`, { type: 'arrayBuffer', cacheTtl: 86400 });
  const headers = { 'content-type': s.mime, 'accept-ranges': 'bytes', ...base };
  const range = req.headers.get('range');
  let start = 0, end = total - 1, status = 200;
  if (range) {
    const m = range.match(/^bytes=(\d*)-(\d*)$/);
    if (!m || (m[1] === '' && m[2] === '')) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${total}`, ...SECURITY } });
    if (m[1] === '') { start = Math.max(0, total - Number(m[2])); }
    else { start = Number(m[1]); if (m[2] !== '') end = Math.min(total - 1, Number(m[2])); }
    if (start >= total || start > end) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${total}`, ...SECURITY } });
    // Answer at most one part per request; the browser asks for the rest.
    end = Math.min(end, (Math.floor(start / CHUNK) + 1) * CHUNK - 1);
    status = 206;
    headers['content-range'] = `bytes ${start}-${end}/${total}`;
  }
  headers['content-length'] = String(end - start + 1);
  if (req.method === 'HEAD') return new Response(null, { status, headers });
  const first = Math.floor(start / CHUNK), last = Math.floor(end / CHUNK);
  let n = first;
  const stream = new ReadableStream({
    async pull(ctrl) {
      if (n > last) { ctrl.close(); return; }
      const buf = await part(n);
      if (!buf) { ctrl.error(new Error('missing part')); return; }
      const off = n * CHUNK, from = Math.max(0, start - off), to = Math.min(buf.byteLength, end - off + 1);
      ctrl.enqueue(new Uint8Array(buf, from, to - from));
      n++;
    },
  });
  return new Response(stream, { status, headers });
}

// ---- Counter for the hook game and the rules popup: POST /api/game (adds one), GET /api/game/stats (private) ----
// Only totals per day are saved: no names, addresses or cookies.
const GAME_EVENTS = new Set(['start', 'finish', 'share', 'rules', 'rulesread']);

async function countGame(req, env) {
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);
  if (!sameSite(req)) return json({ ok: false, error: 'Not allowed' }, 403);
  const raw = await req.text();
  if (raw.length > 200) return json({ ok: false, error: 'Bad request' }, 413);
  let d;
  try { d = JSON.parse(raw); } catch { d = null; }
  if (!d || !GAME_EVENTS.has(d.event)) return json({ ok: false, error: 'Bad request' }, 400);
  if (await overLimit(req.headers.get('cf-connecting-ip') || 'unknown', 'game', 150)) return json({ ok: false }, 429);
  const add = [d.event];
  if (d.event === 'start' && d.first === true) add.push('player');
  if (d.event === 'rules' && d.first === true) add.push('rulesperson');
  if (d.event === 'finish') {
    if (!Number.isInteger(d.score) || d.score < 0 || d.score > 5) return json({ ok: false, error: 'Bad request' }, 400);
    add.push('score' + d.score);
  }
  const day = new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10); // Bangladesh date
  const sql = env.DB.prepare('INSERT INTO counts (day, event, n) VALUES (?1, ?2, 1) ON CONFLICT (day, event) DO UPDATE SET n = n + 1');
  await env.DB.batch(add.map(e => sql.bind(day, e)));
  return json({ ok: true });
}

async function gameStats(req, env) {
  if (!env.STATS_KEY || !await same(req.headers.get('x-stats-key') || '', env.STATS_KEY)) return json({ ok: false, error: 'Wrong link' }, 401);
  const { results } = await env.DB.prepare('SELECT day, event, n FROM counts ORDER BY day').all();
  return json({ ok: true, today: new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10), rows: results });
}

export default {
  async fetch(req, env) {
    try {
      return await handle(req, env);
    } catch (e) {
      // Only the path is logged: the rest of an address can hold a sign-in or unsubscribe link.
      const path = new URL(req.url).pathname;
      console.error('unhandled', req.method, path, e && e.message);
      return path.startsWith('/api/')
        ? json({ ok: false, error: 'Something went wrong. Please try again, or email me directly.' }, 500)
        : new Response('Something went wrong. Please try again in a moment.', { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', ...SECURITY } });
    }
  },
};

async function handle(req, env) {
  const url = new URL(req.url);
  // The old domain sends visitors to the new one. Links in emails already sent
  // (review approve, unsubscribe) and signature images keep working on it.
  const oldHost = url.hostname === 'tanvirshuvo.cv' || url.hostname === 'www.tanvirshuvo.cv';
  if (oldHost && !url.pathname.startsWith('/api/') && !url.pathname.startsWith('/email/')) {
    return Response.redirect(SITE + url.pathname + url.search, 301);
  }
  if (url.hostname.startsWith('www.')) {
    url.hostname = url.hostname.slice(4);
    return Response.redirect(url.toString(), 301);
  }
  if (url.pathname === '/api/contact') return contact(req, env);
  if (url.pathname === '/api/game') return countGame(req, env);
  if (url.pathname === '/api/game/stats') return gameStats(req, env);
  if (url.pathname === '/api/subscribe') return subscribe(req, env);
  if (url.pathname === '/api/unsubscribe') return unsubscribe(req, env);
  if (url.pathname === '/api/stories' || url.pathname.startsWith('/api/stories/')) return stories(req, env, url);
  if (url.pathname === '/api/reviews') return listReviews(env);
  if (url.pathname === '/api/review') return submitReview(req, env);
  if (url.pathname === '/api/review/approve') return moderateReview(req, env, 'approve');
  if (url.pathname === '/api/review/remove') return moderateReview(req, env, 'remove');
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
  const edgeTtl = immutable ? 31536000 : ext === 'html' || ext === 'txt' || ext === 'xml' ? 60 : 3600;
  const range = req.headers.get('range');
  const upstream = await fetch(SRC + path.split('/').map(encodeURIComponent).join('/'), {
    headers: range ? { range } : {},
    // Only good answers are kept. A missing file is asked for again soon, because a new build may bring it.
    cf: range ? undefined : { cacheEverything: true, cacheTtlByStatus: { '200-299': edgeTtl, '404': 30, '500-599': 0 } },
  });
  if (upstream.status === 404) return notFound();
  if (!upstream.ok && upstream.status !== 206) {
    return new Response('Upstream error', { status: 502, headers: SECURITY });
  }

  const headers = new Headers({
    'content-type': type,
    'cache-control': immutable ? 'public, max-age=31536000, immutable'
      : ext === 'html' ? 'no-cache' : 'public, max-age=86400',
    'accept-ranges': 'bytes',
    ...SECURITY,
  });
  // Pictures used inside emails are loaded by mail apps on other sites.
  if (path.startsWith('/email/')) headers.set('cross-origin-resource-policy', 'cross-origin');
  for (const h of ['content-length', 'content-range', 'etag', 'last-modified']) {
    const v = upstream.headers.get(h);
    if (v) headers.set(h, v);
  }
  // The visitor already has this exact version: say so instead of sending it again.
  const bare = v => (v || '').trim().replace(/^W\//, '');
  const tag = bare(headers.get('etag'));
  if (!range && tag && (req.headers.get('if-none-match') || '').split(',').some(v => bare(v) === tag)) {
    headers.delete('content-length');
    return new Response(null, { status: 304, headers });
  }
  return new Response(req.method === 'HEAD' ? null : upstream.body, { status: upstream.status, headers });
}
