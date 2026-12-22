// Builds app/light.css from app/globals.css: every rule that sets a colour gets a
// copy under `html.light`, with the colour mapped to the light palette.
// The dark site is untouched (light rules only match when <html> has class "light").
// Run after changing globals.css:  node scripts/make-light-css.mjs
import fs from 'node:fs';
import postcss from 'postcss';

const SRC = new URL('../app/globals.css', import.meta.url);
const OUT = new URL('../app/light.css', import.meta.url);

// Parts that are "screens" (an app window, the video player, overlays on photos and
// video frames): they stay dark in light mode, like a real app or a photo would.
const KEEP_DARK = [/\.kf-/, /\.player/, /\.card-media::after/, /\.ns-media::after/, /\.vf-frame::after/, /\.ps-frame::after/, /\.vf-rec/, /\.card-dur/, /\.ns-dur/, /\.cursor/, /\.film-frame/, /\.glass-stack/, /\.btn-reel-ic/, /\.hg-clip/, /\.hg-tag/, /\.hg-mine/, /\.hgt-pics i/, /\.pc-badge/, /\.wr-steps li::before/, /\.dk-hire/, /\.sh-img/, /\.sh-videos/, /\.sh-play/, /\.sh-wide/];

const hex = h => {
  h = h.slice(1);
  if (h.length <= 4) h = [...h].map(c => c + c).join('');
  const n = parseInt(h.slice(0, 6), 16);
  return { r: (n >> 16) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255, a: h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1 };
};
const toHsl = ({ r, g, b }) => {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s, l };
};
const toRgb = ({ h, s, l }) => {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return { r: r + m, g: g + m, b: b + m };
};
const out = ({ r, g, b }, a) => '#' + [r, g, b, ...(a < 1 ? [a] : [])].map(v => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('');

function mapColor(token, shadow, surface) {
  const c = hex(token), hsl = toHsl(c);
  // see-through white card fills (glass) become clean white surfaces, not grey film
  if (surface && hsl.s < 0.2 && hsl.l > 0.85 && c.a < 0.35) return out({ r: 1, g: 1, b: 1 }, Math.min(1, 0.55 + c.a * 6));
  // shadows: black stays black but softer; white glows become soft dark shadows
  if (shadow) {
    if (hsl.s < 0.2) return out({ r: 0.07, g: 0.07, b: 0.09 }, Math.min(1, c.a * (hsl.l < 0.5 ? 0.22 : 0.3)));
    return token; // coloured (red) glows stay
  }
  // raised dark surfaces (cards, panels) sit above the page, so in light mode they become white
  if (surface && hsl.s < 0.2 && hsl.l > 0.055 && hsl.l < 0.25) return out(toRgb({ h: 40, s: 0.2, l: Math.min(1, 0.975 + (hsl.l - 0.055) * 0.4) }), c.a);
  if (hsl.s < 0.2) {
    // neutral: flip lightness (dark background -> warm off-white, white text -> near-black)
    const l = 0.965 - 0.9 * hsl.l;
    const warm = l > 0.85 ? { h: 40, s: 0.18 } : { h: 240, s: 0.04 };
    return out(toRgb({ h: warm.h, s: warm.s, l }), c.a);
  }
  // saturated and very dark (deep red glows used as backgrounds): turn into a light tint
  if (hsl.l < 0.3) return out(toRgb({ h: hsl.h, s: Math.min(1, hsl.s * 0.7), l: 0.9 }), c.a);
  return token; // reds, blues and brand colours stay as they are
}

const COLOR = /#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3,4}\b/g;
const NAMED = { white: '#ffffff', black: '#000000' };

function mapValue(prop, v, clip) {
  const shadow = /shadow/.test(prop) || /drop-shadow/.test(v);
  const surface = !clip && /^(background|background-color|background-image|--glass)$/.test(prop);
  let s = v.replace(/\b(white|black)\b/g, m => (/(var|url)\(/.test(v) ? m : NAMED[m]));
  s = s.replace(COLOR, t => mapColor(t, shadow && !/^(background|color|border)/.test(prop), surface));
  return s;
}

const prefix = sel => sel.split(',').map(x => {
  x = x.trim();
  if (x === ':root' || x === 'html') return 'html.light';
  if (x.startsWith('html')) return 'html.light' + x.slice(4);
  return 'html.light ' + x;
}).join(', ');

const root = postcss.parse(fs.readFileSync(SRC, 'utf8'));
// Selectors that draw gradient text (background-clip: text). For these, write background-image
// instead of the background shorthand, which would reset the clip and paint a solid block.
const clipText = new Set();
root.walkDecls(/background-clip$/, d => { if (/text/.test(d.value)) d.parent.selector.split(',').forEach(x => clipText.add(x.trim())); });
const res = postcss.root();
let rules = 0;
root.walkRules(rule => {
  if (rule.parent.type === 'atrule' && /keyframes/.test(rule.parent.name)) return;
  // Drop only the selectors that stay dark; keep the rest of a shared rule.
  const sels = rule.selector.split(',').map(x => x.trim()).filter(x => !KEEP_DARK.some(r => r.test(x)));
  if (!sels.length) return;
  const isClip = sels.some(x => clipText.has(x));
  const decls = [];
  rule.each(d => {
    if (d.type !== 'decl') return;
    if (d.prop.startsWith('--') && !/^--(black|black2|white|red|red-deep|blue|mute|line|glass)$/.test(d.prop)) {
      if (!COLOR.test(d.value)) return;
    }
    COLOR.lastIndex = 0;
    const nv = mapValue(d.prop, d.value, isClip);
    const prop = d.prop === 'background' && isClip && /gradient\(/.test(nv) ? 'background-image' : d.prop;
    // Re-emit unchanged colour declarations too (transparent, var(...)), so the light rules keep
    // the same cascade order as the dark ones.
    const colourProp = /^(background|background-color|background-image|color|border|border-color|border-(top|right|bottom|left)(-color)?|box-shadow|outline|outline-color|fill|stroke|-webkit-text-fill-color|text-shadow|caret-color)$/.test(d.prop);
    if (nv !== d.value) { decls.push(postcss.decl({ prop, value: nv, important: d.important })); decls.changed = true; }
    else if (colourProp && !/^--/.test(d.prop)) decls.push(postcss.decl({ prop, value: nv, important: d.important }));
  });
  if (!decls.length) return;
  const nr = postcss.rule({ selector: prefix(sels.join(', ')) });
  decls.forEach(d => nr.append(d));
  // keep the same @media / @supports wrappers
  let node = nr, p = rule.parent;
  while (p && p.type === 'atrule') { const a = postcss.atRule({ name: p.name, params: p.params }); a.append(node); node = a; p = p.parent; }
  res.append(node); rules++;
});
const head = '/* GENERATED by scripts/make-light-css.mjs from globals.css: do not edit by hand. Hand-tuned light rules live in light-extra.css. */\n';
fs.writeFileSync(OUT, head + res.toString() + '\n');
console.log('light rules:', rules);
