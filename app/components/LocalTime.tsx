'use client';
import { useEffect, useState } from 'react';

const ZONE = 'Asia/Dhaka';
const fmt = (d: Date) => new Intl.DateTimeFormat('en-US', { timeZone: ZONE, hour: 'numeric', minute: '2-digit', hour12: true }).format(d);

/** Live local time in Dhaka, so clients abroad can see what time it is for Tanvir right now. */
export default function LocalTime({ className = '' }: { className?: string }) {
  const [now, setNow] = useState<string | null>(null);
  const [diff, setDiff] = useState('');
  useEffect(() => {
    const tick = () => setNow(fmt(new Date()));
    tick();
    // Hours between the visitor and Dhaka (GMT+6), for the tooltip.
    const h = (6 * 60 + new Date().getTimezoneOffset()) / 60;
    setDiff(h === 0 ? 'Same time as you' : `${Math.abs(h)} h ${h > 0 ? 'ahead of' : 'behind'} you`);
    let t = window.setTimeout(function run() { tick(); t = window.setTimeout(run, 60000 - (Date.now() % 60000)); }, 60000 - (Date.now() % 60000));
    return () => clearTimeout(t);
  }, []);
  return (
    <span className={`clock ${className}`} title={`Local time in Dhaka, Bangladesh (GMT+6)${diff ? ' · ' + diff : ''}`}>
      <i className="clock-dot" aria-hidden="true" />
      <span className="clock-txt">
        <span className="clock-k mono">Dhaka<b aria-hidden="true"> · GMT+6</b></span>
        <time className="clock-t" suppressHydrationWarning aria-label={now ? `Local time in Dhaka: ${now}` : undefined}>{now ?? '--:--'}</time>
      </span>
    </span>
  );
}
