'use client';
import Reveal from './Reveal';
import Label from './Label';
import { tools, type Tool } from '../data';

function Logo({ t, n }: { t: Tool; n: number }) {
  return (
    <span className="tool-ic" style={{ background: t.bg, color: t.c }} aria-hidden="true">
      {t.svg ? (
        <svg viewBox="0 0 24 24" width="28" height="28">
          {t.fill === 'url(#gem)' && (
            <defs>
              <linearGradient id={`gem${n}`} x1="0" y1="1" x2="1" y2="0">
                <stop offset="0" stopColor="#4285f4" /><stop offset=".5" stopColor="#9b72cb" /><stop offset="1" stopColor="#d96570" />
              </linearGradient>
            </defs>
          )}
          <path d={t.svg} fill={t.fill === 'url(#gem)' ? `url(#gem${n})` : t.fill} />
        </svg>
      ) : t.ab}
    </span>
  );
}

function Row({ items, reverse }: { items: Tool[]; reverse?: boolean }) {
  // The list is drawn twice so the loop is seamless; the copy is hidden from screen readers.
  return (
    <div className={`tk-row${reverse ? ' rev' : ''}`}>
      <div className="tk-track">
        {[0, 1].map(copy => (
          <ul key={copy} className="tk-list" aria-hidden={copy === 1 ? true : undefined}>
            {items.map(t => (
              <li key={t.name} className="tool">
                <Logo t={t} n={copy} />
                <span className="tool-txt"><b>{t.name}</b><small>{t.use}</small></span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export default function Toolkit() {
  const half = Math.ceil(tools.length / 2);
  return (
    <section className="toolkit sec" id="toolkit">
      <div className="head-row">
        <Reveal><Label>Tools &amp; software</Label></Reveal>
        <Reveal as="h2" delay={0.05}>My creative toolkit</Reveal>
      </div>
      <Reveal className="tk" delay={0.1}>
        <Row items={tools.slice(0, half)} />
        <Row items={tools.slice(half)} reverse />
      </Reveal>
    </section>
  );
}
