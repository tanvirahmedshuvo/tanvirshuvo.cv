/** Adds one to the private counter (/game-stats/). The page never waits for it. */
export function count(event: 'start' | 'finish' | 'share' | 'rules' | 'rulesread', extra: Record<string, number | boolean> = {}) {
  if (navigator.webdriver) return; // automated tests are not visitors
  fetch('/api/game', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ event, ...extra }) }).catch(() => {});
}
/** True only the first time this browser does something, so people can be counted apart from repeats. */
export function firstTime(key: string) {
  try { if (localStorage.getItem(key)) return false; localStorage.setItem(key, '1'); return true; } catch { return false; }
}
