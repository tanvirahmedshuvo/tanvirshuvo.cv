/** Case studies at /case-studies/<slug>/. Everything here is visible in the videos themselves. Add client goals or results only when Tanvir supplies them. */
export type Scene = { img: string; w: number; h: number; alt: string; at?: string; t: string; d: string };
export type CaseStudy = {
  slug: string; video: string; also?: string; service: string; name: string; og: string;
  title: string; description: string; h1: string; lead: string;
  facts: [string, string, string?][]; scenes: Scene[]; vertical?: { img: string; alt: string; t: string; d: string; href: string };
};

const wide = { w: 1280, h: 720 };

export const caseStudies: CaseStudy[] = [
  {
    slug: 'proofwp', video: 'proofwp', also: 'proofwp-reel', service: 'saas-video', name: 'ProofWP', og: '/og-proofwp.jpg',
    title: 'SaaS launch video case study: ProofWP for WooCommerce',
    description: 'How I made the ProofWP launch video: a 55-second animated promo for a WooCommerce review plugin, scene by scene, plus a 34-second vertical version.',
    h1: 'ProofWP launch video',
    lead: 'ProofWP is a WordPress plugin that collects photo and video reviews and shows them on a WooCommerce store. I made this 55-second launch video at Debuggers Studio, where I worked before, and it is on the product’s website.',
    facts: [['Product', 'WordPress plugin for WooCommerce reviews'], ['Video', 'Launch promo, 0:55, 16:9'], ['Made for', 'Debuggers Studio, my previous company'], ['Used on', 'proofwp.com', 'https://proofwp.com/']],
    scenes: [
      { ...wide, img: '/case/proofwp/opening.webp', at: '0:02', alt: 'A falling bar chart over an online shoe store, with the words To turn visitors into buyers', t: 'Open on the problem',
        d: 'The first scene is about the store owner. A falling sales chart covers a product page, then the screen clears for two short lines: “No trust” and “No sales”. The logo comes after that.' },
      { ...wide, img: '/case/proofwp/reviews.webp', at: '0:10', alt: 'Review cards with photos and star ratings around the words Collect photo and video reviews', t: 'Show the product at work',
        d: 'Review cards with photos and star ratings fly in around the line “Collect photo and video reviews”. The viewer sees what the plugin collects while reading what it does.' },
      { ...wide, img: '/case/proofwp/widgets.webp', at: '0:22', alt: 'A 3D carousel of review widgets, each card with a name and a short description', t: 'Fit eight widgets into one move',
        d: 'The plugin has eight ways to display reviews. They sit on one rotating 3D carousel, so each widget reaches the centre with its name and a short description while its neighbours blur.' },
      { ...wide, img: '/case/proofwp/requests.webp', at: '0:39', alt: 'An envelope icon joined by a dashed line to a Follow up button, with the words Set up follow up email', t: 'Turn a feature into a movement',
        d: 'An automatic email is hard to picture, so an envelope travels along a dotted curve while the text explains when the request goes out. For the follow-up email, a dashed line runs from the envelope to a button.' },
      { ...wide, img: '/case/proofwp/data.webp', at: '0:49', alt: 'The words You own your data joined by lines to three labels: Self-hosted, Full control and No SaaS lock-in', t: 'Answer the last question',
        d: '“You own your data” connects to three labels: self-hosted, full control and no SaaS lock-in. A growth chart and the logo close the video.' },
    ],
    vertical: { img: '/case/proofwp/vertical.webp', alt: 'The vertical ProofWP video, with one large widget card in the centre of the screen', t: 'A shorter version for Reels',
      d: 'I rebuilt the video for 9:16 and cut it from 55 to 34 seconds. Headlines break onto two lines, and the carousel shows one large card at a time, so the text stays readable on a phone.', href: '/videos/proofwp-reel/' },
  },
];

export const caseOfVideo = (slug: string) => caseStudies.find(c => c.video === slug || c.also === slug);
