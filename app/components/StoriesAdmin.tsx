'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ago, storyThumb, StoryViewer, type Story } from './Stories';

type Me = 'loading' | 'out' | 'in';
type Picked = { file: Blob; mime: string; type: 'image' | 'video'; url: string; w: number; h: number; dur: number; poster: Blob | null; name: string };

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/webm'];
const MAX_VIDEO = 95 * 1024 * 1024;
const mb = (n: number) => (n / 1024 / 1024).toFixed(n > 10 * 1024 * 1024 ? 0 : 1) + ' MB';

const toBlob = (c: HTMLCanvasElement, type: string, q: number) => new Promise<Blob | null>(res => c.toBlob(res, type, q));

/** Shrinks a photo to at most 1080 × 1920 (story size) so it loads fast; also makes a small thumbnail. */
async function preparePhoto(file: File): Promise<Picked> {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.decoding = 'async';
  img.src = url;
  await img.decode();
  const k = Math.min(1, 1080 / img.naturalWidth, 1920 / img.naturalHeight);
  const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  c.getContext('2d')!.drawImage(img, 0, 0, w, h);
  let out = await toBlob(c, 'image/webp', 0.86);
  if (!out || out.type !== 'image/webp') out = await toBlob(c, 'image/jpeg', 0.88);
  if (!out) throw new Error('This photo could not be read.');
  const poster = await thumb(img, img.naturalWidth, img.naturalHeight);
  return { file: out, mime: out.type, type: 'image', url: URL.createObjectURL(out), w, h, dur: 0, poster, name: file.name };
}
async function thumb(src: CanvasImageSource, sw: number, sh: number) {
  const side = Math.min(sw, sh), t = document.createElement('canvas'); t.width = t.height = 240;
  // square crop from the upper middle, where faces usually are
  t.getContext('2d')!.drawImage(src, (sw - side) / 2, Math.max(0, (sh - side) * 0.3), side, side, 0, 0, 240, 240);
  return toBlob(t, 'image/jpeg', 0.82);
}
/** Reads a video's size and length, and grabs a frame for the thumbnail. */
async function prepareVideo(file: File): Promise<Picked> {
  const mime = file.type || (file.name.toLowerCase().endsWith('.mov') ? 'video/quicktime' : 'video/mp4');
  if (!VIDEO_TYPES.includes(mime)) throw new Error('Use an MP4, MOV or WebM video.');
  if (file.size > MAX_VIDEO) throw new Error(`This video is ${mb(file.size)}. Keep it under 95 MB: trim it, or export it at 1080p.`);
  const url = URL.createObjectURL(file);
  const v = document.createElement('video');
  v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
  const meta = await new Promise<boolean>(res => { v.onloadedmetadata = () => res(true); v.onerror = () => res(false); setTimeout(() => res(false), 8000); });
  let poster: Blob | null = null;
  if (meta && v.videoWidth) {
    v.currentTime = Math.min(3, (v.duration || 1) * 0.35);
    await new Promise(res => { v.onseeked = res; setTimeout(res, 4000); });
    try { poster = await thumb(v, v.videoWidth, v.videoHeight); } catch { poster = null; }
  }
  return { file, mime, type: 'video', url, w: v.videoWidth || 0, h: v.videoHeight || 0, dur: v.duration || 0, poster, name: file.name };
}

/** Sends one part with upload progress (fetch has no upload progress). */
function put(url: string, body: Blob, onProgress: (sent: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open('PUT', url);
    x.upload.onprogress = e => onProgress(e.loaded);
    x.onload = () => { if (x.status === 200) resolve(); else { let m = 'Upload failed.'; try { m = JSON.parse(x.responseText).error || m; } catch {} reject(new Error(m)); } };
    x.onerror = () => reject(new Error('The connection dropped. Please try again.'));
    x.send(body);
  });
}
const post = async (path: string, data?: unknown) => {
  const r = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data ?? {}) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.ok) throw Object.assign(new Error(d.error || 'Something went wrong. Please try again.'), { status: r.status });
  return d;
};

export default function StoriesAdmin() {
  const [me, setMe] = useState<Me>('loading');
  const [sent, setSent] = useState('');
  const [list, setList] = useState<Story[]>([]);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [caption, setCaption] = useState('');
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState(false);
  const [pct, setPct] = useState(0);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(() => fetch('/api/stories', { cache: 'no-store' }).then(r => r.json()).then(d => setList(d.stories || [])).catch(() => {}), []);
  useEffect(() => {
    fetch('/api/stories/me', { cache: 'no-store' }).then(r => r.json()).then(d => setMe(d.admin ? 'in' : 'out')).catch(() => setMe('out'));
    load();
  }, [load]);
  useEffect(() => () => { if (picked) URL.revokeObjectURL(picked.url); }, [picked]);

  const signIn = async () => {
    setBusy(true); setMsg(null);
    try { await post('/api/stories/login'); setSent('Sign-in link sent. Open your email on this device and tap “Sign in & post stories”.'); }
    catch (e) { setMsg({ kind: 'err', text: (e as Error).message }); }
    setBusy(false);
  };
  const signOut = async () => { await post('/api/stories/logout').catch(() => {}); setMe('out'); };
  const expired = (e: unknown) => { if ((e as { status?: number }).status === 401) setMe('out'); };

  const choose = async (f: File | undefined) => {
    setMsg(null);
    if (!f) return;
    try {
      if (f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name)) {
        if (!IMAGE_TYPES.includes(f.type) && !/heic|heif/i.test(f.type + f.name)) throw new Error('Use a JPG, PNG or WebP photo.');
        setPicked(await preparePhoto(f));
      } else if (f.type.startsWith('video/') || /\.(mp4|mov|webm)$/i.test(f.name)) {
        const p = await prepareVideo(f);
        setPicked(p);
        if (p.dur > 90) setMsg({ kind: 'err', text: `This video is ${Math.round(p.dur)} seconds. Stories work best under 60 seconds, but you can still post it.` });
      } else throw new Error('Pick a photo or a video.');
    } catch (e) {
      setPicked(null);
      setMsg({ kind: 'err', text: (e as Error).message || 'This file could not be read. Try another one.' });
    }
  };

  const publish = async () => {
    if (!picked) return;
    setBusy(true); setPct(0); setMsg(null);
    try {
      const l = link.trim();
      const d = await post('/api/stories/new', { mime: picked.mime, size: picked.file.size, w: picked.w, h: picked.h, dur: picked.dur, caption, link: l && !/^https?:\/\//i.test(l) ? 'https://' + l : l });
      const total = picked.file.size;
      for (let n = 0; n < d.chunks; n++) {
        const part = picked.file.slice(n * d.chunk, Math.min(total, (n + 1) * d.chunk));
        await put(`/api/stories/upload?id=${d.id}&n=${n}`, part, sent => setPct(Math.min(99, Math.round(((n * d.chunk + sent) / total) * 100))));
      }
      if (picked.poster) await put(`/api/stories/poster?id=${d.id}`, picked.poster, () => {});
      await post('/api/stories/publish', { id: d.id });
      setPct(100);
      setMsg({ kind: 'ok', text: 'Posted! It shows on your homepage within a minute.' });
      setPicked(null); setCaption(''); setLink('');
      if (fileRef.current) fileRef.current.value = '';
      load();
    } catch (e) { expired(e); setMsg({ kind: 'err', text: (e as Error).message }); }
    setBusy(false);
  };

  const remove = async (s: Story) => {
    if (!confirm('Delete this story? It disappears from your site.')) return;
    try { await post('/api/stories/delete', { id: s.id }); setList(l => l.filter(x => x.id !== s.id)); }
    catch (e) { expired(e); setMsg({ kind: 'err', text: (e as Error).message }); }
  };
  const save = async (s: Story, c: string, lk: string) => {
    try {
      const l = lk.trim();
      const d = await post('/api/stories/edit', { id: s.id, caption: c, link: l && !/^https?:\/\//i.test(l) ? 'https://' + l : l });
      setList(ls => ls.map(x => (x.id === s.id ? d.story : x))); setEditing(null);
    } catch (e) { expired(e); setMsg({ kind: 'err', text: (e as Error).message }); }
  };

  return (
    <div className="sa-wrap">
      <header className="sa-head">
        <a href="/" className="sa-logo">TANVIR<span>.</span></a>
        <span className="sa-tag mono">Stories</span>
        {me === 'in' && <button type="button" className="sa-ghost" onClick={signOut}>Sign out</button>}
      </header>

      {me === 'loading' && <p className="sa-note">Loading…</p>}

      {me === 'out' && (
        <section className="sa-card sa-login">
          <h1>Post a story</h1>
          <p>Only you can post here. Tap the button and a sign-in link goes to your email. No password needed; you stay signed in for 30 days on this device.</p>
          {sent ? <p className="sa-ok" role="status">{sent}</p>
            : <button type="button" className="sa-btn" onClick={signIn} disabled={busy}>{busy ? 'Sending…' : 'Email me a sign-in link'}</button>}
          {msg && <p className={msg.kind === 'ok' ? 'sa-ok' : 'sa-err'} role="alert">{msg.text}</p>}
        </section>
      )}

      {me === 'in' && (<>
        <section className="sa-card">
          <h1>New story</h1>
          <div className="sa-new">
            <label className={`sa-drop${picked ? ' has' : ''}`}>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm" onChange={e => choose(e.target.files?.[0])} disabled={busy} />
              {picked
                ? (picked.type === 'image'
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={picked.url} alt="Preview" />
                  : <video src={picked.url} muted playsInline loop autoPlay controls={false} />)
                : <span className="sa-drop-in"><b>+</b>Tap to pick a photo or video<small>Vertical 9:16 looks best · videos up to 95 MB</small></span>}
            </label>
            <div className="sa-form">
              {picked && <p className="sa-file">{picked.type === 'video' ? `Video · ${Math.round(picked.dur)}s` : 'Photo'} · {mb(picked.file.size)}
                <button type="button" className="sa-link-btn" onClick={() => { setPicked(null); if (fileRef.current) fileRef.current.value = ''; }} disabled={busy}>Change</button></p>}
              <label className="sa-field">Caption <span className="sa-count">{caption.length}/220</span>
                <textarea value={caption} maxLength={220} rows={3} onChange={e => setCaption(e.target.value)} placeholder="e.g. New logo animation for a SaaS client ✨" disabled={busy} />
              </label>
              <label className="sa-field">Link <span className="sa-opt">optional</span>
                <input type="url" inputMode="url" value={link} onChange={e => setLink(e.target.value)} placeholder="https://tanvirahmedshuvo.com/videos/…" disabled={busy} />
              </label>
              <button type="button" className="sa-btn" onClick={publish} disabled={!picked || busy}>{busy ? `Posting… ${pct}%` : 'Post story'}</button>
              {busy && <div className="sa-bar" aria-hidden="true"><i style={{ width: pct + '%' }} /></div>}
              {msg && <p className={msg.kind === 'ok' ? 'sa-ok' : 'sa-err'} role={msg.kind === 'ok' ? 'status' : 'alert'}>{msg.text}</p>}
              <p className="sa-tip">Tip: on iPhone, set Camera → Formats → <b>Most Compatible</b> so videos play on every browser.</p>
            </div>
          </div>
        </section>

        <section className="sa-card">
          <h2>Your stories <span className="sa-opt">{list.length}</span></h2>
          {!list.length && <p className="sa-note">No stories yet. Your first one will appear on your homepage under the big moving ticker.</p>}
          <ul className="sa-list">
            {list.map((s, k) => (
              <li key={s.id}>
                <button type="button" className="sa-th" onClick={() => setPreview(k)} aria-label="Preview">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={storyThumb(s)} alt="" loading="lazy" />
                  {s.type === 'video' && <i aria-hidden="true">▶</i>}
                </button>
                {editing === s.id ? <EditRow s={s} onSave={save} onCancel={() => setEditing(null)} /> : (
                  <div className="sa-meta">
                    <p>{s.caption || <em>No caption</em>}</p>
                    <small>{ago(s.date)} ago · {s.type}{s.link ? ' · has link' : ''}</small>
                    <div className="sa-acts">
                      <button type="button" className="sa-ghost" onClick={() => setEditing(s.id)}>Edit</button>
                      <button type="button" className="sa-ghost danger" onClick={() => remove(s)}>Delete</button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
        {preview !== null && <StoryViewer list={list} start={preview} onSeen={noop} onClose={closePreview(setPreview)} />}
      </>)}
    </div>
  );
}
const noop = () => {};
const cache = new WeakMap<object, () => void>();
function closePreview(set: (v: null) => void) { if (!cache.has(set)) cache.set(set, () => set(null)); return cache.get(set)!; }

function EditRow({ s, onSave, onCancel }: { s: Story; onSave: (s: Story, c: string, l: string) => void; onCancel: () => void }) {
  const [c, setC] = useState(s.caption);
  const [l, setL] = useState(s.link);
  return (
    <div className="sa-meta sa-edit">
      <textarea value={c} maxLength={220} rows={2} onChange={e => setC(e.target.value)} aria-label="Caption" />
      <input type="url" value={l} onChange={e => setL(e.target.value)} placeholder="Link (optional)" aria-label="Link" />
      <div className="sa-acts"><button type="button" className="sa-btn sm" onClick={() => onSave(s, c, l)}>Save</button><button type="button" className="sa-ghost" onClick={onCancel}>Cancel</button></div>
    </div>
  );
}
