/** Sends an event to Google Analytics when the tag has loaded; does nothing otherwise. */
export function track(name: string, params: Record<string, string | number> = {}) {
  const w = window as unknown as { gtag?: (...a: unknown[]) => void };
  w.gtag?.('event', name, params);
}
