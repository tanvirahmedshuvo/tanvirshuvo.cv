import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <main className="nf">
      <p className="nf-code mono">Error 404 · Frame not found</p>
      <h1>This shot didn&rsquo;t make <span className="outline">the final cut</span></h1>
      <p className="muted">The page you are looking for has moved or never existed.</p>
      <div className="hero-btns">
        <a className="btn-pill" href="/">Back to home<span className="arr">↗</span></a>
        <a className="btn-text" href="/videos/">See all videos<span>↘</span></a>
      </div>
    </main>
  );
}
