'use client';
import { useEffect, useState } from 'react';

const ZONE = 'Asia/Dhaka';
const fmt = (d: Date) => new Intl.DateTimeFormat('en-US', { timeZone: ZONE, hour: 'numeric', minute: '2-digit', hour12: true }).format(d);

/** Live local time in Bangladesh, so clients abroad can see what time it is for Tanvir right now. */
export default function LocalTime({ className = '' }: { className?: string }) {
  const [now, setNow] = useState<string | null>(null);
  const [diff, setDiff] = useState('');
  useEffect(() => {
    const tick = () => setNow(fmt(new Date()));
    tick();
    // Hours between the visitor and Bangladesh (GMT+6), for the tooltip.
    const h = (6 * 60 + new Date().getTimezoneOffset()) / 60;
    setDiff(h === 0 ? 'Same time as you' : `${Math.abs(h)} h ${h > 0 ? 'ahead of' : 'behind'} you`);
    let t = window.setTimeout(function run() { tick(); t = window.setTimeout(run, 60000 - (Date.now() % 60000)); }, 60000 - (Date.now() % 60000));
    return () => clearTimeout(t);
  }, []);
  // "4:42 PM" -> "4", "42 PM", so the colon can blink like a running clock
  const [hh, rest] = now ? [now.split(':')[0], now.split(':')[1]] : ['--', '--'];
  return (
    <span className={`clock ${className}`} title={`Local time in Bangladesh (GMT+6)${diff ? ' · ' + diff : ''}`}>
      <svg className="clock-flag" viewBox="0 0 20 12" aria-hidden="true">
        <rect width="20" height="12" rx="2.4" fill="#006a4e" />
        <circle cx="9" cy="6" r="3.6" fill="#f42a41" />
      </svg>
      <span className="clock-txt">
        <span className="clock-k mono">BD time<b aria-hidden="true"> · GMT+6</b></span>
        <time className="clock-t" suppressHydrationWarning aria-label={now ? `Local time in Bangladesh: ${now}` : undefined}>
          {hh}<span className="clock-colon" aria-hidden="true">:</span>{rest}
        </time>
      </span>
    </span>
  );
}
