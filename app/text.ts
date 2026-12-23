/** Message under a form when sending fails. The browser reports a lost connection as a TypeError with an unhelpful text. */
export function failText(x: unknown) {
  if (x instanceof TypeError || !(x instanceof Error)) return 'Could not send. Please check your internet connection and try again. Your text is still here.';
  return x.message;
}

/** Keeps hyphenated words such as "e-commerce" and "B-roll" on one line. Only for text on the page, not for meta tags. */
export const keepWords = (s: string) => s.replace(/\b(e|B)-(?=commerce|roll)/g, '$1-\u2060');
