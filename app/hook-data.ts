/**
 * "Spot the hook" game. Each round is one real video from the portfolio with two possible openings:
 * clip `a` is its true first 3 seconds, clip `b` is a scene from later in the same video.
 * The clips are cut from public/work/reels/ into public/hook/ as <n>a.mp4 and <n>b.mp4.
 */
export type HookRound = { n: number; slug: string; name: string; goal: string; real: string; other: string; why: string; tip: string };

export const rounds: HookRound[] = [
  { n: 1, slug: 'proofwp-reel', name: 'ProofWP', goal: 'An ad for a WooCommerce reviews plugin',
    real: 'The word “Struggling” fills the screen, then “To turn visitors into buyers?” over a falling sales chart.',
    other: 'Three short lines swap in one after another: “No reviews”, “No trust”, “No sales”.',
    why: 'It opens on a question the viewer already asks themselves. “No reviews, no trust, no sales” is strong too, but it lands harder as the answer.',
    tip: 'Ask the viewer’s question before you give yours.' },
  { n: 2, slug: 'creator-edit', name: 'Creator-style edit', goal: 'A talking-head video by a YouTube creator',
    real: 'A man looks into the camera while captions build up: “don’t know that I’m actually”, with a red cross.',
    other: 'YouTube thumbnails fly onto a dark blue grid and a spotlight lands on the words “subtitles, caption”.',
    why: 'A face and an unfinished sentence. You stay to hear the end of it. The flying thumbnails look better, but they mean nothing until you know who is talking.',
    tip: 'Start with a person and a sentence people want finished.' },
  { n: 3, slug: 'expo-billboard', name: 'Expo billboard', goal: 'A promo for an education expo',
    real: 'A blurred ball sharpens into a tiny planet made of city buildings, then the camera dives towards the street.',
    other: 'A blank billboard under a cloudy sky gets the expo logo, then the date.',
    why: 'Movement first, information second. The spinning city makes you wonder what you are looking at, and the billboard then gives the date to people who are already watching.',
    tip: 'Show something people need a second to work out.' },
  { n: 4, slug: 'unipass', name: 'UniPass Global', goal: 'A reel about studying in South Korea',
    real: 'A fast blur snaps to a presenter, and big text pops up: “Minimum IELTS 5.5”.',
    other: 'The screen goes dark and “Seoul, capital” appears in large yellow letters.',
    why: 'Students first want to know “can I get in?”. One clear number answers that straight away. Seoul only matters once they know they qualify.',
    tip: 'Put one specific number in the first 3 seconds.' },
  { n: 5, slug: 'sky-dashboard', name: 'One dashboard', goal: 'A Bangla ad for online shop owners',
    real: 'A presenter turns to the camera as “Fake Order” appears behind his head in big gold letters.',
    other: 'The same presenter points at the camera while the Bangla caption asks what happens if a customer refuses the parcel.',
    why: 'It names the problem in two words, big enough to read with the sound off. The other clip explains the same problem, but takes a whole sentence to do it.',
    tip: 'Say the problem in two words, and make it readable on mute.' },
];
