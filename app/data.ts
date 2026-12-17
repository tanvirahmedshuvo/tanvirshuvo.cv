export const links = {
  upwork: 'https://www.upwork.com/freelancers/~0115d6568a6e19110a',
  linkedin: 'https://www.linkedin.com/in/shuvo-2b5046200',
  github: 'https://github.com/tanvirahmedshuvo',
  drive: 'https://drive.google.com/drive/folders/1H7ge1ZLA7cAHyEKePxEFjhUFHJQSznrO',
  email: 'tanvir.ahmed96421@gmail.com',
};

export const rotating = ['brands', 'products', 'stories', 'pixels'];

export const services = [
  { n: '01', t: 'Motion graphics', d: 'Animated logos, kinetic typography, explainers and product highlights.', tag: 'After Effects' },
  { n: '02', t: 'Promo video editing', d: 'Story-led cuts with pacing, colour, sound and captions that sell the product.', tag: 'Premiere Pro' },
  { n: '03', t: 'Short-form reels', d: 'Vertical videos for Reels, TikTok and Shorts, built to stop the scroll.', tag: '9:16' },
  { n: '04', t: 'Social creatives', d: 'Posts, thumbnails, banners and ad creatives that stay true to the brand.', tag: 'Photoshop · Illustrator' },
  { n: '05', t: 'Brand storytelling', d: 'Campaign videos and visual systems, consistent across every platform.', tag: 'Campaigns' },
  { n: '06', t: 'UI & graphic design', d: 'Interface and graphic design, from my time in a development team.', tag: 'Figma' },
];

export type Job = { role: string; company: string; place: string; when: string; note: string; now?: boolean; freelance?: boolean };

export const jobs: Job[] = [
  { role: 'Motion Designer & Video Editor', company: 'SkyCommerce', place: 'Uttara, Dhaka', when: 'Oct 2026 – Present', now: true,
    note: 'Motion graphics, promotional videos and short-form reels for the company’s e-commerce brands.' },
  { role: 'Freelance Motion Designer & Video Editor', company: 'Upwork', place: 'Remote', when: '2022 – Present', now: true, freelance: true,
    note: 'Motion graphics and video editing for international clients around the world, alongside my full-time roles.' },
  { role: 'Video Editor & Graphic Designer', company: 'Maximus Education and Migration', place: 'Banani, Dhaka', when: 'Jul 2026 – Sep 2026',
    note: 'Video content, motion graphics, social creatives, thumbnails, banners and marketing assets in line with the brand.' },
  { role: 'Motion Designer & Video Editor', company: 'Debuggers Studio', place: 'Dhaka', when: 'Jan 2026 – Jul 2026',
    note: 'Motion graphics, video editing and visual storytelling for digital platforms, campaigns and brand content.' },
  { role: 'Intern, Development & Innovation', company: 'Edesh Limited', place: 'Dhaka', when: 'Aug 2021 – Mar 2022',
    note: 'Interface and graphic design in the development and innovation team.' },
];

export const tools = [
  { ab: 'Ae', name: 'After Effects', use: 'Motion graphics', c: '#9999ff', bg: '#00005b' },
  { ab: 'Pr', name: 'Premiere Pro', use: 'Video editing', c: '#9999ff', bg: '#00005b' },
  { ab: 'Ps', name: 'Photoshop', use: 'Image editing', c: '#31a8ff', bg: '#001e36' },
  { ab: 'Ai', name: 'Illustrator', use: 'Vector design', c: '#ff9a00', bg: '#330000' },
  { ab: 'Id', name: 'InDesign', use: 'Layout', c: '#ff3366', bg: '#49021f' },
  { ab: 'Fg', name: 'Figma', use: 'UI design', c: '#fff', bg: '#0b0b0d' },
  { ab: 'Cl', name: 'Claude', use: 'Scripts, ideas & code', c: '#fff', bg: '#d97757' },
  { ab: 'Gp', name: 'ChatGPT', use: 'Scripts & ideas', c: '#fff', bg: '#0b0b0d' },
  { ab: 'Ge', name: 'Gemini', use: 'Research', c: '#fff', bg: '#2448ff' },
  { ab: 'Mj', name: 'Midjourney', use: 'Image generation', c: '#fff', bg: '#0b0b0d' },
  { ab: 'Le', name: 'Leonardo AI', use: 'Image generation', c: '#fff', bg: '#ff3b2f' },
];

export const marquee = ['Motion graphics', 'Video editing', 'Short-form reels', 'Product promos', 'Kinetic type', 'Social creatives', 'Brand stories'];

export const stats = ['100% Job Success on Upwork', 'Motion graphics', '32+ Upwork jobs', 'International clients', 'Video editing', 'Freelancing since 2022', 'Short-form reels & ads', '3 studio & brand roles', 'After Effects · Premiere Pro'];

export const upwork = {
  title: 'Video Editor & Motion Designer | Short-Form Content, Ads & Reels',
  jss: '100%', jobs: '32+', hours: 58,
};

export const process = [
  { n: '01', t: 'Brief & research', pts: ['Goals and audience', 'Brand and references', 'Platforms and formats'], icon: 'search' },
  { n: '02', t: 'Script & storyboard', pts: ['Hook and message', 'Style frames', 'Shot list and timing'], icon: 'board' },
  { n: '03', t: 'Animate & edit', pts: ['Motion graphics', 'Cut, colour and sound', 'Captions and graphics'], icon: 'play' },
  { n: '04', t: 'Review & deliver', pts: ['Feedback rounds', 'Exports for every platform', 'Source files on request'], icon: 'box' },
];

export const serviceTags: Record<string, string[]> = {
  '01': ['Logo animation', 'Kinetic type', 'Explainers', 'UI animation'],
  '02': ['Story & pacing', 'Colour', 'Sound design', 'Captions'],
  '03': ['Reels', 'TikTok', 'Shorts', 'Video ads', 'Hooks'],
  '04': ['Ad creatives', 'Thumbnails', 'Banners'],
  '05': ['Campaigns', 'Brand systems', 'Product launches'],
  '06': ['Figma', 'Interfaces', 'Graphics'],
};

export type WorkItem = {
  slug: string; title: string; client: string; blurb: string; tags: string[];
  length: string; lang?: string; poster: string; src: string; preview?: number;
};

/** Featured first; the rest appear in the grid. */
export const works: WorkItem[] = [
  { slug: 'proofwp', title: 'ProofWP', client: 'WooCommerce plugin launch',
    blurb: 'A launch video for a plugin that collects photo and video reviews: kinetic type, animated UI mock-ups and review-card walls.',
    tags: ['Motion graphics', 'UI animation', 'SaaS promo'], length: '0:55', poster: '/work/proofwp.webp', src: '/work/proofwp.mp4', preview: 4 },
  { slug: 'reelwp', title: 'ReelWP', client: 'Shoppable video for WooCommerce',
    blurb: '“Today’s customers don’t read websites. They experience them.” A product video showing shoppable reels, carousels, grids and marquees on a store.',
    tags: ['Product promo', 'UI animation', 'Kinetic type'], length: '1:11', poster: '/work/reelwp.webp', src: '/work/reelwp.mp4', preview: 2 },
  { slug: 'dspos', title: 'DS POS', client: 'Business management software ad',
    blurb: 'A Bangla marketing ad for a POS system: stock, billing, reports and customer records, explained with animated UI and icons.',
    tags: ['Explainer', 'Bangla motion type', 'Software ad'], length: '1:07', lang: 'বাংলা', poster: '/work/dspos.webp', src: '/work/dspos.mp4', preview: 24 },
  { slug: 'expo', title: 'Global Education Expo 2026', client: 'Maximus Education and Migration',
    blurb: 'An event intro with kinetic type and photo-card transitions across study destinations, ending on the expo identity.',
    tags: ['Event promo', 'Kinetic type', 'Brand intro'], length: '0:30', poster: '/work/expo.webp', src: '/work/expo.mp4', preview: 6 },
  { slug: 'course-ad', title: 'Tech career course ad', client: 'Long-form talking-head ad',
    blurb: 'A Bangla presenter-led ad cut with motion graphics callouts, animated captions and B-roll to keep a long video moving.',
    tags: ['Talking head', 'Motion callouts', 'Long-form ad'], length: '2:44', lang: 'বাংলা', poster: '/work/course-ad.webp', src: '/work/course-ad.mp4', preview: 40 },
];

/** Vertical 9:16 reels. */
export const reels: WorkItem[] = [
  { slug: 'praava', title: 'Praava Health', client: 'Complete Body Check package',
    blurb: 'A Bangla health-care ad: a relatable hook, an animated body scan and a wall of 17 tests, ending on the booking number.',
    tags: ['Health ad', 'Bangla type'], length: '1:01', lang: 'বাংলা', poster: '/work/reels/praava.webp', src: '/work/reels/praava.mp4', preview: 2 },
  { slug: 'unipass', title: 'UniPass Global', client: 'Study in South Korea',
    blurb: 'A presenter-led reel for a March intake, with bold animated callouts, university logos and an application walkthrough.',
    tags: ['Talking head', 'Callouts'], length: '1:11', poster: '/work/reels/unipass.webp', src: '/work/reels/unipass.mp4', preview: 4 },
  { slug: 'proofwp-reel', title: 'ProofWP', client: 'Vertical cut for Reels',
    blurb: 'The ProofWP launch, re-built for 9:16: punchy type, floating widget cards and a growth chart.',
    tags: ['SaaS promo', 'UI animation'], length: '0:34', poster: '/work/reels/proofwp-reel.webp', src: '/work/reels/proofwp-reel.mp4', preview: 15 },
  { slug: 'creator-edit', title: 'Creator-style edit', client: 'Practice edit',
    blurb: 'A YouTube-creator style edit with kinetic captions, animated UI and graph moments between talking-head shots.',
    tags: ['Kinetic captions', 'Motion graphics'], length: '0:26', poster: '/work/reels/creator-edit.webp', src: '/work/reels/creator-edit.mp4', preview: 2 },
  { slug: 'goals-edit', title: 'Goals reel', client: 'Practice edit',
    blurb: 'A clean, mint-and-white motivational edit: cut-out presenter, animated clock, phone mock-ups and sticky-note steps.',
    tags: ['Cut-outs', 'Clean motion'], length: '0:30', poster: '/work/reels/goals-edit.webp', src: '/work/reels/goals-edit.mp4', preview: 7 },
];
