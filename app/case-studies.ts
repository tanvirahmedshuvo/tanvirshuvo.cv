/** Case studies at /case-studies/<slug>/. Everything here is visible in the videos themselves. Tanvir confirmed making all of each video alone. Add client goals or results only when Tanvir supplies them. */
export type Scene = { img: string; w: number; h: number; alt: string; at?: string; t: string; d: string };
export type CaseStudy = {
  slug: string; video: string; also?: string; service: string; name: string; og: string; color: string;
  title: string; description: string; h1: string; lead: string; card: { img: string; line: string };
  facts: [string, string, string?][]; steps: string[]; scenes: Scene[]; vertical?: { img: string; alt: string; t: string; d: string; href: string };
};

/** Tanvir's own order of work, the same for every video. Each case study says what happened at each step. */
export const workflow = ['Understand the product', 'Make the plan', 'Write the script', 'Record the voice', 'Gather the assets', 'Animate', 'Add interaction sounds', 'Add the music', 'Finish the video'];
/** The nine steps in three groups of three. */
export const phases = ['Plan', 'Create', 'Finish'];

const wide = { w: 1280, h: 720 };

export const caseStudies: CaseStudy[] = [
  {
    slug: 'proofwp', video: 'proofwp', also: 'proofwp-reel', service: 'saas-video', name: 'ProofWP', og: '/og-proofwp.jpg', color: '#2f66f0',
    title: 'SaaS launch video case study: ProofWP for WooCommerce',
    description: 'How I made the ProofWP launch video: a 55-second animated promo for a WooCommerce review plugin, scene by scene, plus a 34-second vertical version.',
    h1: 'ProofWP launch video',
    card: { img: '/case/proofwp/thumb.webp', line: 'How eight review widgets fit into one 3D carousel.' },
    lead: 'ProofWP is a WordPress plugin that collects photo and video reviews and shows them on a WooCommerce store. I made this 55-second launch video at Debuggers Studio, where I worked before, and it is on the product’s website.',
    facts: [['Product', 'WordPress plugin for WooCommerce reviews'], ['My role', 'Everything: script, storyboard, voice, design, animation and sound design'], ['Video', 'Launch promo, 0:55, 16:9'], ['Made for', 'Debuggers Studio, my previous company'], ['Used on', 'proofwp.com', 'https://proofwp.com/']],
    steps: [
      'I start by learning what the product does and who buys it. ProofWP collects photo and video reviews and shows them on a WooCommerce store, so the viewer is a store owner who wants more sales.',
      'I plan the storyline and storyboard before I open any animation software. The order here is problem, product, widgets, email requests, then data ownership.',
      'I write short lines that can be read on screen. “No trust” and “No sales” set up the problem in four words.',
      'The voice comes before the animation. Its timing decides how long each scene stays on screen.',
      'I collect what the scenes need: the plugin’s screens, its eight widgets, review photos, icons and the logo.',
      'This is where the still parts start to move: the falling chart, the review cards, the 3D carousel and the envelope on its dotted path.',
      'I place sounds on what moves on screen, such as cards, buttons and transitions, so each action can be heard as well as seen.',
      'The background music goes in after the voice and the sounds, and sits under them.',
      'I watch the whole video, fix the timing and export it. For ProofWP I then rebuilt it as a 34-second vertical version.',
    ],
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
  {
    slug: 'dspos', video: 'dspos', service: 'saas-video', name: 'DS POS', og: '/og-dspos.jpg', color: '#0b6fcf',
    title: 'Software explainer ad case study: DS POS in Bangla',
    description: 'How I made the DS POS ad: a 67-second Bangla explainer for point-of-sale software, from the shop owner’s problem to stock, billing and reports on screen.',
    h1: 'DS POS explainer ad',
    card: { img: '/case/dspos/thumb.webp', line: 'A Bangla ad that explains shop software with one turning wheel.' },
    lead: 'DS POS is point-of-sale software for shops and small businesses. I made this Bangla ad at Debuggers Studio, where I worked before. It runs 1:07 and explains stock, accounts, billing and customer records with animated type, icons and the software’s own screens.',
    facts: [['Product', 'Point-of-sale software'], ['My role', 'Everything: script, storyboard, voice, design, animation and sound design'], ['Video', 'Explainer ad in Bangla, 1:07, 16:9'], ['Made for', 'Debuggers Studio, my previous company'], ['Product site', 'dspos.xyz', 'https://dspos.xyz/']],
    steps: [
      'I start by learning what the product does and who uses it. DS POS handles stock, accounts, billing and customer records for shops, so the viewer is a busy shop owner.',
      'I plan the storyline and storyboard first. The ad begins with the owner’s problem and the paper notepad, and the software appears only after that.',
      'I wrote the script in Bangla, in the way a shop owner talks. It asks a direct question: do you still keep accounts on paper or from memory?',
      'The voice comes before the animation. Its timing decides when the wheel turns and how long each feature stays.',
      'I collect what the scenes need: pictures of the owner and the paperwork, the software’s own screens, icons and the logo.',
      'This is where the still parts start to move: the turning wheel, the stock screen in 3D and the five account labels.',
      'I place sounds on what moves on screen, such as labels, icons and scene changes, so each action can be heard as well as seen.',
      'The background music goes in after the voice and the sounds, and sits under them so the Bangla stays clear.',
      'I watch the whole ad, fix the timing and export the finished 1:07 video.',
    ],
    scenes: [
      { ...wide, img: '/case/dspos/problem.webp', at: '0:05', alt: 'A worried business owner at a desk piled with papers, with Bangla text above him', t: 'Start with the shop owner',
        d: 'A smiling owner hears that the business is growing every day. The picture then cuts to the same man at a dark desk full of paper, and the text asks if things are getting more complicated without him noticing.' },
      { ...wide, img: '/case/dspos/paper.webp', at: '0:12', alt: 'A pencil writing on a notepad beside a question in Bangla about keeping accounts on paper', t: 'Name the old habit',
        d: 'A pencil writes on a notepad while the ad asks a direct question in Bangla: do you still keep your accounts on paper or from memory? The product appears only after that, on a laptop and a phone.' },
      { ...wide, img: '/case/dspos/stock.webp', at: '0:25', alt: 'The DS POS stock screen tilted in 3D above a wheel of coloured feature circles', t: 'Use one wheel for four features',
        d: 'Inventory, accounts, billing and customer records sit on a wheel at the bottom of the screen. Each turn brings one feature to the top, so the viewer always knows which part is being explained.' },
      { ...wide, img: '/case/dspos/accounts.webp', at: '0:31', alt: 'Five coloured labels with icons for income, credit, cash, supplier dues and records', t: 'Break accounts into labels',
        d: 'The accounts part shows no spreadsheet. Five labels with icons appear around the circle: income and expense, credit sales, cash sales, supplier dues and full records.' },
      { ...wide, img: '/case/dspos/phone.webp', at: '1:02', alt: 'A hand holding a phone that shows DS POS, beside a line of Bangla text', t: 'End in the owner’s hand',
        d: 'The last line says the owner can follow sales and dues from anywhere, at home or abroad, and a hand holds the software on a phone. The logo, a demo phone number and the website close the ad.' },
    ],
  },
  {
    slug: 'reelswp', video: 'reelwp', service: 'saas-video', name: 'ReelsWP', og: '/og-reelswp.jpg', color: '#9333ea',
    title: 'WordPress plugin promo video case study: ReelsWP',
    description: 'How I made the ReelsWP promo: a 71-second video for a WordPress plugin that adds shoppable reels to a store, from the first line to the analytics screen.',
    h1: 'ReelsWP promo video',
    card: { img: '/case/reelswp/thumb.webp', line: 'How a dark opening turns purple when the product arrives.' },
    lead: 'ReelsWP is a WordPress plugin that adds shoppable vertical videos to a WooCommerce store. This promo runs 1:11 and shows the plugin working on a store, with kinetic type and animated interface scenes.',
    facts: [['Product', 'Shoppable video plugin for WordPress'], ['My role', 'Everything: script, storyboard, voice, design, animation and sound design'], ['Video', 'Product promo, 1:11, 16:9'], ['Plugin by', 'Debuggers Studio, my previous company'], ['Product page', 'ReelsWP on WordPress.org', 'https://wordpress.org/plugins/ecomm-reels/']],
    steps: [
      'I start by learning what the product does and who buys it. ReelsWP adds shoppable vertical videos to a store, so the viewer is a store owner whose visitors leave too soon.',
      'I plan the storyline and storyboard first. Here the colour is part of the plan: dark scenes for the problem, then white and purple once short videos come in.',
      'I write lines that work both as speech and as type on screen. The first one is “Today’s customers don’t read websites. They experience them.”',
      'The voice comes before the animation. Its timing decides when each word and each scene appears.',
      'I collect what the scenes need: vertical clips, product photos, store pages, the plugin’s screens and the logo.',
      'This is where the still parts start to move: the store page in 3D, the fan of vertical clips, the three layouts and the line chart.',
      'I place sounds on what moves on screen, such as cards, layouts and scene changes, so each action can be heard as well as seen.',
      'The background music goes in after the voice and the sounds, and sits under them.',
      'I watch the whole video, fix the timing and export the finished 1:11 promo.',
    ],
    scenes: [
      { ...wide, img: '/case/reelswp/opening.webp', at: '0:03', alt: 'An online store floating over a dark photo of a laptop, with the words Today’s customers don’t read websites, they experience them', t: 'Open with a claim',
        d: '“Today’s customers don’t read websites. They experience them.” A store page scrolls in 3D beside the words. The next lines name the problem: you bring people to your website, but most visitors don’t stay.' },
      { ...wide, img: '/case/reelswp/ugc.webp', at: '0:17', alt: 'Five vertical videos in a row under the words Your customers are addicted to short form videos and UGC', t: 'Change the mood with colour',
        d: 'The first scenes are dark. When the video turns to short-form content, the screen goes white and purple and five vertical clips fan out. Purple then stays as the colour of the product.' },
      { ...wide, img: '/case/reelswp/store.webp', at: '0:23', alt: 'A Related products row where each product is a vertical video with a name and price', t: 'Show it on a real page',
        d: 'The plugin is shown inside a sneaker shop. Product photos turn into vertical videos, and each one carries the product name and price, so a store owner can picture it on their own site.' },
      { ...wide, img: '/case/reelswp/layouts.webp', at: '0:38', alt: 'Grid, carousel and marquee layouts playing on one dark screen', t: 'Put three layouts on one screen',
        d: 'Grid, carousel and marquee appear one after another and keep moving together. The viewer can compare all three in one look.' },
      { ...wide, img: '/case/reelswp/stats.webp', at: '0:52', alt: 'A line chart of clicks, views and conversions on a purple background', t: 'Finish the practical part',
        d: 'A short menu lists where videos can be imported from, and a chart draws lines for clicks, views and conversions. The video then returns to people and ends on the logo with “Make Every Video Shoppable”.' },
    ],
  },
];

export const caseOfVideo = (slug: string) => caseStudies.find(c => c.video === slug || c.also === slug);
