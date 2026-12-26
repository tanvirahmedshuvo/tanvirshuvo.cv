export const links = {
  upwork: 'https://www.upwork.com/freelancers/~0115d6568a6e19110a',
  linkedin: 'https://www.linkedin.com/in/shuvo-2b5046200',
  github: 'https://github.com/tanvirahmedshuvo',
  drive: 'https://drive.google.com/drive/folders/1H7ge1ZLA7cAHyEKePxEFjhUFHJQSznrO',
  email: 'service@tanvirahmedshuvo.com',
  /** Google Calendar booking page. While this is empty, every "Book a free call" button stays hidden. */
  call: '',
};

/** Project types offered in the contact and review forms. worker.js accepts only these. */
export const kinds = ['Video ad', 'Motion graphics', 'SaaS / product promo', 'YouTube / long video', 'Video editing', 'Reels', 'Something else'];

export const rotating = ['brands', 'products', 'stories', 'pixels'];

export const services: { n: string; t: string; d: string; tag: string; page?: string }[] = [
  { n: '01', t: 'Motion graphics', d: 'Logo animation, kinetic typography, explainers and product highlights, animated to match your brand.', tag: 'After Effects' },
  { n: '02', t: 'Video ads', d: 'Ads for Facebook, Instagram, TikTok and YouTube. Each one opens with a hook, makes the offer clear and ends with a call to action.', tag: 'Paid social', page: 'video-ads' },
  { n: '03', t: 'Promo video editing', d: 'Product videos built around one story, with finished colour, sound and captions.', tag: 'Premiere Pro', page: 'saas-video' },
  { n: '04', t: 'YouTube & long videos', d: 'Complete edits for YouTube and other long videos. I tighten the pacing, then add captions, graphics, colour and sound.', tag: '16:9', page: 'youtube-video-editing' },
  { n: '05', t: 'Short-form reels', d: 'Vertical videos for Reels, TikTok and Shorts, edited so the hook lands in the first seconds.', tag: '9:16', page: 'reels-editing' },
  { n: '06', t: 'Social creatives', d: 'Social posts, thumbnails, banners and ad creatives designed to match your brand.', tag: 'Photoshop · Illustrator' },
  { n: '07', t: 'Brand storytelling', d: 'Campaign videos and visual systems that keep your brand consistent on every platform.', tag: 'Campaigns' },
  { n: '08', t: 'UI & graphic design', d: 'Interface and graphic design, drawing on my time in a development team.', tag: 'Figma' },
];

/**
 * Prices in US dollars, used by the price calculator and the FAQ.
 * `regular` is what clients pay from their second project on; the others are the discounted first-project prices.
 */
export const prices = { short: 25, minute: 15, longMinute: 10, saas: 100, regular: { short: 37.5, minute: 22.5, longMinute: 15, saas: 150 } };
/** Direct clients pay this share (percent) before work starts. */
export const deposit = 40;
/** Rounds of changes included in every price. */
export const rounds = 2;
/** Minutes of one video at the `minute` price; each minute after that costs `longMinute`. */
export const longAfter = 8;
/** Price of editing one video of `mins` finished minutes. */
export const editPrice = (mins: number, p: { minute: number; longMinute: number }) => Math.min(mins, longAfter) * p.minute + Math.max(0, mins - longAfter) * p.longMinute;
/** 37.5 -> "$37.50", 25 -> "$25" */
export const usd = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

export type Job = { role: string; company: string; place: string; when: string; note: string; now?: boolean; freelance?: boolean };

export const jobs: Job[] = [
  { role: 'Motion Designer & Video Editor', company: 'SkyCommerce', place: 'Uttara, Dhaka', when: 'Oct 2026 – Present', now: true,
    note: 'I produce motion graphics, promotional videos and short-form reels for the company’s e-\u2060commerce brands.' },
  { role: 'Freelance Motion Designer & Video Editor', company: 'Upwork', place: 'Remote', when: '2022 – Present', now: true, freelance: true,
    note: 'I deliver motion graphics and video editing for international clients, alongside my full-\u2060time roles.' },
  { role: 'Video Editor & Graphic Designer', company: 'Maximus Education and Migration', place: 'Banani, Dhaka', when: 'Jul 2026 – Sep 2026',
    note: 'I produced videos, motion graphics, social creatives, thumbnails, banners and marketing assets in line with the company’s brand.' },
  { role: 'Motion Designer & Video Editor', company: 'Debuggers Studio', place: 'Dhaka', when: 'Jan 2026 – Jul 2026',
    note: 'I created motion graphics and edited videos for digital platforms, campaigns and brand content.' },
  { role: 'Intern, Development & Innovation', company: 'Edesh Limited', place: 'Dhaka', when: 'Aug 2021 – Mar 2022',
    note: 'I worked on interface and graphic design in the development and innovation team.' },
];

export type Tool = { name: string; use: string; bg: string; ab?: string; c?: string; svg?: string; fill?: string };

export const tools: Tool[] = [
  { name: 'After Effects', use: 'Motion graphics & animation', ab: 'Ae', c: '#9999ff', bg: '#00005b' },
  { name: 'Premiere Pro', use: 'Video editing', ab: 'Pr', c: '#9999ff', bg: '#00005b' },
  { name: 'DaVinci Resolve', use: 'Colour grading & editing', svg: 'M17.621 0 5.977.004c-1.37 0-2.756.345-3.762 1.11a4.925 4.925 0 0 0-1.61 2.003C.233 3.93 0 5.02 0 5.951l.012 12.2c.002 1.604.479 3.057 1.461 4.112.984 1.056 2.462 1.683 4.331 1.691L16.856 24c1.26.005 3.095-.036 4.303-.714 1.075-.605 2.025-1.556 2.497-2.984.278-.84.345-2.084.344-3.147l-.021-11.13c-.002-.888-.15-2.023-.547-2.934-.425-.976-1.181-1.815-2.322-2.425C20.353.26 19.123 0 17.622 0zm0 .93c1.378 0 2.538.295 3.04.565.977.523 1.544 1.166 1.889 1.96.315.721.47 1.793.473 2.572l.018 11.13c.002 1.013-.097 2.257-.298 2.86-.396 1.202-1.146 1.946-2.063 2.462-.814.457-2.612.593-3.82.588l-11.05-.044c-1.657-.007-2.832-.534-3.626-1.386-.792-.851-1.212-2.06-1.212-3.485L.999 5.95c0-.829.196-1.827.474-2.437.345-.757.75-1.207 1.365-1.674C3.585 1.27 4.868.97 6.08.97zm-5.66 3.423c-1.976.089-3.204 1.658-3.214 3.29.019 1.443 1.635 3.481 2.884 4.53.12.099.154.109.33.18.062.025.198-.047.327-.135.36-.245.993-.947 1.648-1.738a7.67 7.67 0 0 0 1.031-1.683c.409-.89.261-1.599.235-1.888a3.983 3.983 0 0 0-.99-1.692 3.36 3.36 0 0 0-2.251-.864zm4.172 7.922a10.185 10.185 0 0 0-3.244.61c-.15.058-.26.1-.374.17-.057.036-.11.135-.105.292.017.433.29 1.278.624 2.27.384 1.135 1.066 2.27 1.844 2.74a3.23 3.23 0 0 0 2.53.342c.832-.243 1.595-.868 1.962-1.546.986-1.818.19-3.548-1.121-4.417-.447-.296-1.133-.445-1.89-.46-.074 0-.15-.002-.226-.001zm-8.432.038a6.201 6.201 0 0 0-.752.047c-.596.078-.932.273-1.29.51a3.177 3.177 0 0 0-1.365 1.979c-.075.552-.086 1.053.033 1.507.433 1.389 1.326 2.222 2.847 2.452.636.028 1.37-.063 1.99-.45 1.269-.782 2.08-3.17 2.412-4.742.053-.176.035-.357-.013-.42-.005-.067-.044-.113-.19-.183-.398-.192-1.32-.417-2.375-.6a7.68 7.68 0 0 0-1.297-.1z', fill: '#ffffff', bg: '#233a51' },
  { name: 'CapCut', use: 'Quick short-form edits', ab: 'Cc', c: '#ffffff', bg: '#000000' },
  { name: 'Photoshop', use: 'Thumbnails & image editing', ab: 'Ps', c: '#31a8ff', bg: '#001e36' },
  { name: 'Illustrator', use: 'Vector & logo design', ab: 'Ai', c: '#ff9a00', bg: '#330000' },
  { name: 'InDesign', use: 'Print layouts', ab: 'Id', c: '#ff3366', bg: '#49021f' },
  { name: 'Canva', use: 'Social posts & quick designs', ab: 'Ca', c: '#ffffff', bg: 'linear-gradient(135deg, #00c4cc, #7d2ae8)' },
  { name: 'Figma', use: 'UI design & storyboards', svg: 'M15.852 8.981h-4.588V0h4.588c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.491-4.49 4.491zM12.735 7.51h3.117c1.665 0 3.019-1.355 3.019-3.019s-1.355-3.019-3.019-3.019h-3.117V7.51zm0 1.471H8.148c-2.476 0-4.49-2.014-4.49-4.49S5.672 0 8.148 0h4.588v8.981zm-4.587-7.51c-1.665 0-3.019 1.355-3.019 3.019s1.354 3.02 3.019 3.02h3.117V1.471H8.148zm4.587 15.019H8.148c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h4.588v8.98zM8.148 8.981c-1.665 0-3.019 1.355-3.019 3.019s1.355 3.019 3.019 3.019h3.117V8.981H8.148zM8.172 24c-2.489 0-4.515-2.014-4.515-4.49s2.014-4.49 4.49-4.49h4.588v4.441c0 2.503-2.047 4.539-4.563 4.539zm-.024-7.51a3.023 3.023 0 0 0-3.019 3.019c0 1.665 1.365 3.019 3.044 3.019 1.705 0 3.093-1.376 3.093-3.068v-2.97H8.148zm7.704 0h-.098c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h.098c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.49-4.49 4.49zm-.097-7.509c-1.665 0-3.019 1.355-3.019 3.019s1.355 3.019 3.019 3.019h.098c1.665 0 3.019-1.355 3.019-3.019s-1.355-3.019-3.019-3.019h-.098z', fill: '#f24e1e', bg: '#1e1e1e' },
  { name: 'Adobe Firefly', use: 'AI image & video generation', ab: 'Ff', c: '#ff6b6b', bg: '#2b0a0d' },
  { name: 'Claude', use: 'Scripts, ideas & code', svg: 'm4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z', fill: '#d97757', bg: '#f4f1ea' },
  { name: 'ChatGPT', use: 'Scripts & brainstorming', ab: 'GPT', c: '#ffffff', bg: '#10a37f' },
  { name: 'Gemini', use: 'Research & ideas', svg: 'M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81', fill: 'url(#gem)', bg: '#ffffff' },
  { name: 'Google AI Studio', use: 'AI prototyping & prompts', ab: 'AI', c: '#ffffff', bg: 'linear-gradient(135deg, #4285f4, #9b72cb)' },
  { name: 'Midjourney', use: 'AI image generation', ab: 'Mj', c: '#ffffff', bg: '#0b0b0d' },
  { name: 'Leonardo AI', use: 'AI concepts & visuals', ab: 'Le', c: '#ffffff', bg: 'linear-gradient(135deg, #7b2ff7, #f107a3)' },
];

export const marquee = ['Motion graphics', 'Video editing', 'Short-form reels', 'Product promos', 'Kinetic type', 'Social creatives', 'Brand stories'];

export const stats = ['100% Job Success on Upwork', 'Motion graphics', '32+ Upwork jobs', 'International clients', 'Video editing', 'Freelancing since 2022', 'Video ads', 'YouTube videos', 'Short-form reels', '3 studio & brand roles', 'After Effects · Premiere Pro'];

export const upwork = {
  title: 'Video Editor & Motion Designer | Short-Form Content, Ads & Reels',
  jss: '100%', jobs: '32+',
};

export const process = [
  { n: '01', t: 'Brief & research', pts: ['Goals and audience', 'Brand and references', 'Platforms and formats'], icon: 'search' },
  { n: '02', t: 'Script & storyboard', pts: ['Hook and message', 'Style frames', 'Shot list and timing'], icon: 'board' },
  { n: '03', t: 'Animate & edit', pts: ['Motion graphics', 'Cut, colour and sound', 'Captions and graphics'], icon: 'play' },
  { n: '04', t: 'Review & deliver', pts: ['Feedback rounds', 'Exports for every platform', 'Source files on request'], icon: 'box' },
];

export const serviceTags: Record<string, string[]> = {
  '01': ['Logo animation', 'Kinetic type', 'Explainers', 'UI animation'],
  '02': ['Facebook & Instagram ads', 'TikTok ads', 'YouTube ads', 'Product ads', 'Software ads', 'Hooks & CTAs'],
  '03': ['Story & pacing', 'Colour', 'Sound design', 'Captions'],
  '04': ['YouTube videos', 'Talking head', 'Captions', 'Sound'],
  '05': ['Reels', 'TikTok', 'Shorts', 'Hooks'],
  '06': ['Ad creatives', 'Thumbnails', 'Banners'],
  '07': ['Campaigns', 'Brand systems', 'Product launches'],
  '08': ['Figma', 'Interfaces', 'Graphics'],
};

export type Category = 'saas' | 'ads' | 'brand' | 'creator';

/** Video categories, in the order the videos page shows them. */
export const categories: { id: Category; name: string; blurb: string }[] = [
  { id: 'saas', name: 'SaaS & product motion', blurb: 'Launch videos, feature explainers and animated UI for software and e-commerce products.' },
  { id: 'ads', name: 'Video ads', blurb: 'Ads for social media and YouTube, built around a hook and one clear offer.' },
  { id: 'brand', name: 'Event & brand promos', blurb: 'Event intros and brand pieces with kinetic type and transitions.' },
  { id: 'creator', name: 'Creator-style edits', blurb: 'YouTube and social edits with animated captions, on-screen graphics and quick pacing.' },
];

/** One red dot tells the whole story: played first from the hero's "Watch reel" button. */
export const redDot = {
  slug: 'red-dot', title: 'One red dot', client: 'Md Tanvir Ahmed Shuvo', cat: 'creator' as const,
  blurb: 'A 36-second vertical intro led by one red dot. It starts as a countdown, then works as a playhead, a keyframe, a play button and an export bar.',
  tags: ['Motion graphics', 'Kinetic type', 'Intro'], length: '0:36',
  poster: '/work/red-dot.webp', src: '/work/red-dot.mp4',
  /** smaller file shown to phone visitors */
  srcV: '/work/red-dot-720.mp4', date: '2026-12-26',
};

/** The 3D portfolio promo, played second from the hero's "Watch reel" button. */
export const clickToEdit = {
  slug: 'click-to-edit', title: 'Click to edit', client: 'Md Tanvir Ahmed Shuvo', cat: 'creator' as const,
  blurb: 'A 32-second vertical promo with 3D scenes, animated interfaces and cuts on the beat. It shows my videos and this website on a laptop and a phone.',
  tags: ['3D motion', 'UI animation', 'Portfolio promo'], length: '0:32',
  poster: '/work/click-to-edit.webp', src: '/work/click-to-edit.mp4',
  /** smaller file shown to phone visitors */
  srcV: '/work/click-to-edit-720.mp4', date: '2026-12-24',
};

/** The 32-second portfolio promo, played from the hero's "Watch reel" button. */
export const showreel = {
  slug: 'showreel', title: 'Showreel 2026', client: 'Md Tanvir Ahmed Shuvo', cat: 'saas' as const,
  blurb: 'A 32-second promo for my portfolio, made with kinetic type, UI animation and SaaS-style motion design.',
  tags: ['Showreel', 'Motion graphics', 'Kinetic type'], length: '0:32',
  poster: '/work/showreel.webp', src: '/work/showreel.mp4',
  /** 9:16 cut shown to phone visitors */
  posterV: '/work/showreel-9x16.webp', srcV: '/work/showreel-9x16.mp4', date: '2026-12-21',
};

/** "Who am I?" intro, a vertical clip played before the showreel from the hero's "Watch reel" button. */
export const whoAmI = {
  slug: 'who-am-i', title: 'Who am I?', client: 'Md Tanvir Ahmed Shuvo', cat: 'creator' as const,
  blurb: 'A short vertical introduction to who I am and what I do, in my own red, black and white.',
  tags: ['Intro', 'Kinetic type'], length: '0:08',
  poster: '/work/who-am-i.webp', src: '/work/who-am-i.mp4', date: '2026-12-21',
};

export type WorkItem = {
  slug: string; title: string; client: string; blurb: string; tags: string[];
  length: string; lang?: string; poster: string; src: string; preview?: number; cat: Category;
  /** 1:1 video shown in the reels grid. */ square?: boolean;
  /** When it was added to the site (ISO date). */ date?: string;
};

/** Featured first; the rest appear in the grid. */
export const works: WorkItem[] = [
  { slug: 'proofwp', cat: 'saas', title: 'ProofWP', client: 'WooCommerce plugin launch',
    blurb: 'A launch video for a plugin that collects photo and video reviews, with kinetic type, animated UI mock-ups and walls of review cards.',
    tags: ['Motion graphics', 'UI animation', 'SaaS promo'], length: '0:55', poster: '/work/proofwp.webp', src: '/work/proofwp.mp4', preview: 4 },
  { slug: 'reelwp', cat: 'saas', title: 'ReelsWP', client: 'Shoppable video for WooCommerce',
    blurb: '“Today’s customers don’t read websites. They experience them.” A product video that shows shoppable reels, carousels, grids and marquees working on a store.',
    tags: ['Product promo', 'UI animation', 'Kinetic type'], length: '1:11', poster: '/work/reelwp.webp', src: '/work/reelwp.mp4', preview: 2 },
  { slug: 'dspos', cat: 'ads', title: 'DS POS', client: 'Business management software ad',
    blurb: 'A Bangla ad for a POS system. Animated UI and icons explain stock, billing, reports and customer records.',
    tags: ['Explainer', 'Bangla motion type', 'Software ad'], length: '1:07', lang: 'বাংলা', poster: '/work/dspos.webp', src: '/work/dspos.mp4', preview: 24 },
  { slug: 'expo', cat: 'brand', title: 'Global Education Expo 2026', client: 'Maximus Education and Migration',
    blurb: 'An event intro that moves through the study destinations with kinetic type and photo-card transitions, then ends on the expo identity.',
    tags: ['Event promo', 'Kinetic type', 'Brand intro'], length: '0:30', poster: '/work/expo.webp', src: '/work/expo.mp4', preview: 6 },
  { slug: 'course-ad', cat: 'ads', title: 'Tech career course ad', client: 'Long-form talking-head ad',
    blurb: 'A long Bangla presenter-led ad. Motion graphics callouts, animated captions and B-roll keep the pace up.',
    tags: ['Talking head', 'Motion callouts', 'Long-form ad'], length: '2:44', lang: 'বাংলা', poster: '/work/course-ad.webp', src: '/work/course-ad.mp4', preview: 40 },
];

/** Vertical 9:16 reels. */
export const reels: WorkItem[] = [
  { slug: 'praava', cat: 'ads', title: 'Praava Health', client: 'Complete Body Check package',
    blurb: 'A Bangla health-care ad that opens on a relatable hook, then shows an animated body scan and a wall of 17 tests before the booking number.',
    tags: ['Health ad', 'Bangla type'], length: '1:01', lang: 'বাংলা', poster: '/work/reels/praava.webp', src: '/work/reels/praava.mp4', preview: 2 },
  { slug: 'sky-all-in-one', cat: 'saas', title: 'All-in-one store', client: 'SkyCommerce',
    blurb: 'A Bangla package offer: after the presenter’s hook, motion graphics cover courier partners, accounts, Google Analytics, Facebook Pixel and server-side tracking.',
    tags: ['E-commerce ad', 'Motion graphics'], length: '1:03', lang: 'বাংলা', poster: '/work/reels/sky-all-in-one.webp', src: '/work/reels/sky-all-in-one.mp4', preview: 27, date: '2026-12-20' },
  { slug: 'sky-returns', cat: 'saas', title: 'Fake orders & returns', client: 'SkyCommerce',
    blurb: 'A Bangla explainer on fake orders and parcel returns. Presenter shots are cut with flat animated scenes, a spinning parcel, product-match cards and a falling return-rate chart.',
    tags: ['Explainer', 'Flat animation'], length: '1:00', lang: 'বাংলা', poster: '/work/reels/sky-returns.webp', src: '/work/reels/sky-returns.mp4', preview: 30, date: '2026-12-20' },
  { slug: 'sky-oneclick', cat: 'saas', title: 'One click, everything', client: 'SkyCommerce',
    blurb: 'A 30-second Bangla reel with a whip-pan hook and app-style icon cards for website, stock, fake-order checks and courier booking. It closes by asking viewers to comment.',
    tags: ['Social ad', 'Icon animation'], length: '0:30', lang: 'বাংলা', poster: '/work/reels/sky-oneclick.webp', src: '/work/reels/sky-oneclick.mp4', preview: 9, date: '2026-12-20' },
  { slug: 'sky-no-developer', cat: 'ads', title: 'No developer needed', client: 'SkyCommerce',
    blurb: 'A square ad. The presenter talks about the cost of hiring a developer, then a screen recording shows the store editor building a grocery shop.',
    tags: ['1:1 ad', 'Screen recording'], length: '1:15', lang: 'বাংলা', poster: '/work/reels/sky-no-developer.webp', src: '/work/reels/sky-no-developer.mp4', preview: 40, square: true, date: '2026-12-20' },
  { slug: 'skybuy', cat: 'ads', title: 'Store features walkthrough', client: 'SkyCommerce',
    blurb: 'A two-minute Bangla presenter video on the SkyBuy store tools. UI pop-ups and icon callouts explain order confirmation, courier booking, fake-order checks and Facebook Pixel.',
    tags: ['Talking head', 'UI callouts'], length: '2:04', lang: 'বাংলা', poster: '/work/reels/skybuy.webp', src: '/work/reels/skybuy.mp4', preview: 24, date: '2026-12-20' },
  { slug: 'sky-website', cat: 'ads', title: 'Your own website', client: 'SkyCommerce',
    blurb: 'A Bangla reel for sellers who only have a Facebook page. Website pop-ups, office B-roll and word-by-word captions lead to the e-commerce site builder.',
    tags: ['Talking head', 'Word captions'], length: '0:45', lang: 'বাংলা', poster: '/work/reels/sky-website.webp', src: '/work/reels/sky-website.mp4', preview: 2, date: '2026-12-20' },
  { slug: 'sky-dashboard', cat: 'ads', title: 'One dashboard', client: 'SkyCommerce',
    blurb: 'A Bangla ad about managing accounts, courier booking and delivery history in one dashboard, with highlighted captions and order-to-delivery icons.',
    tags: ['Talking head', 'Icon callouts'], length: '0:50', lang: 'বাংলা', poster: '/work/reels/sky-dashboard.webp', src: '/work/reels/sky-dashboard.mp4', preview: 20, date: '2026-12-20' },
  { slug: 'sky-story', cat: 'ads', title: 'Website story ad', client: 'SkyCommerce',
    blurb: 'A two-person scene in which a customer asks for a website and the presenter shows him the store builder on his phone, cut with screen inserts and captions.',
    tags: ['Story ad', 'Dialogue edit'], length: '0:45', lang: 'বাংলা', poster: '/work/reels/sky-story.webp', src: '/work/reels/sky-story.mp4', preview: 25, date: '2026-12-20' },
  { slug: 'sky-courier', cat: 'ads', title: 'Courier booking', client: 'SkyCommerce',
    blurb: 'A short Bangla ad for sellers who book couriers by hand every day, with logo pop-ups, a workflow graphic and karaoke-style captions.',
    tags: ['Social ad', 'Karaoke captions'], length: '0:30', lang: 'বাংলা', poster: '/work/reels/sky-courier.webp', src: '/work/reels/sky-courier.mp4', preview: 10, date: '2026-12-20' },
  { slug: 'expo-cinematic', cat: 'brand', title: 'Dream to graduate', client: 'Global Education Expo 2026',
    blurb: 'A cinematic story reel for Maximus Education and Migration. Short title cards (Dream, Hard Work, Global Journey, Graduate) divide the scenes of a student’s path, and the reel ends on the expo invitation.',
    tags: ['Cinematic edit', 'Title cards'], length: '1:04', poster: '/work/reels/expo-cinematic.webp', src: '/work/reels/expo-cinematic.mp4', preview: 40, date: '2026-12-20' },
  { slug: 'expo-australia', cat: 'brand', title: 'Four Australian universities', client: 'Global Education Expo 2026',
    blurb: 'A university showcase reel for Maximus Education and Migration. Each university gets campus footage, a logo card and animated benefit labels, and the reel ends on the expo identity.',
    tags: ['Event promo', 'Info callouts'], length: '0:46', poster: '/work/reels/expo-australia.webp', src: '/work/reels/expo-australia.mp4', preview: 8, date: '2026-12-20' },
  { slug: 'expo-study-abroad', cat: 'brand', title: 'Study abroad', client: 'Global Education Expo 2026',
    blurb: 'A presenter-led reel shot at the venue and cut with destination footage. An animated end section lists university, admission, scholarship and study options.',
    tags: ['Talking head', 'Motion graphics'], length: '0:47', poster: '/work/reels/expo-study-abroad.webp', src: '/work/reels/expo-study-abroad.mp4', preview: 4, date: '2026-12-20' },
  { slug: 'expo-billboard', cat: 'brand', title: 'Expo billboard', client: 'Global Education Expo 2026',
    blurb: 'A 19-second reel in which a spinning aerial city shot lands on a billboard with the expo date, time and venue as day turns to night.',
    tags: ['Event promo', 'Billboard mock-up'], length: '0:19', poster: '/work/reels/expo-billboard.webp', src: '/work/reels/expo-billboard.mp4', preview: 6, date: '2026-12-20' },
  { slug: 'unipass', cat: 'ads', title: 'UniPass Global', client: 'Study in South Korea',
    blurb: 'A presenter-led reel for a March intake, with animated callouts, university logos and a walkthrough of the application.',
    tags: ['Talking head', 'Callouts'], length: '1:11', poster: '/work/reels/unipass.webp', src: '/work/reels/unipass.mp4', preview: 4 },
  { slug: 'proofwp-reel', cat: 'saas', title: 'ProofWP', client: 'Vertical cut for Reels',
    blurb: 'The ProofWP launch video rebuilt for 9:16, with large type, floating widget cards and a growth chart.',
    tags: ['SaaS promo', 'UI animation'], length: '0:34', poster: '/work/reels/proofwp-reel.webp', src: '/work/reels/proofwp-reel.mp4', preview: 15 },
  { slug: 'creator-edit', cat: 'creator', title: 'Creator-style edit', client: 'Practice edit',
    blurb: 'A YouTube-creator style edit with kinetic captions, plus animated UI and graphs between the talking-head shots.',
    tags: ['Kinetic captions', 'Motion graphics'], length: '0:26', poster: '/work/reels/creator-edit.webp', src: '/work/reels/creator-edit.mp4', preview: 2 },
  { slug: 'goals-edit', cat: 'creator', title: 'Goals reel', client: 'Practice edit',
    blurb: 'A motivational edit in mint and white, with a cut-out presenter, an animated clock, phone mock-ups and sticky-note steps.',
    tags: ['Cut-outs', 'Clean motion'], length: '0:30', poster: '/work/reels/goals-edit.webp', src: '/work/reels/goals-edit.mp4', preview: 7 },
];

/** A client review. `source: 'upwork'` marks one copied word for word from Tanvir's Upwork profile. */
export type Review = { id: string; name: string; role: string; kind: string; rating: number; text: string; date: string; source?: 'upwork' };

/** Best reviews from Upwork, copied exactly as clients wrote them (shown first, with an Upwork badge). */
export const upworkReviews: Review[] = [
  { id: 'up-video-editor', source: 'upwork', rating: 5, date: '2023-12-13', kind: 'Video editing', name: 'Video editing', role: 'Upwork client',
    text: "Amazing experience MD Tanvir is the best freelancer I've ever dealt with He is so professional and very patient Thanks…" },
  { id: 'up-canva', source: 'upwork', rating: 5, date: '2024-12-05', kind: 'Template design', name: 'GIMP to Canva template', role: 'Upwork client',
    text: 'I cannot recommend this freelancer more highly. He responded very quickly to my request, provided exactly what I wanted and…' },
  { id: 'up-handbags', source: 'upwork', rating: 5, date: '2025-01-03', kind: 'Product visuals', name: 'Luxury handbag colour conversions', role: 'Upwork client',
    text: 'MD Tanvir, provided superior work which several other freelancers were unable to provide such as Product Color Conversions, AI and…' },
  { id: 'up-book', source: 'upwork', rating: 5, date: '2024-06-28', kind: 'Illustration', name: "Children's book illustrations", role: 'Upwork client',
    text: 'I regularly work with Tanvir on the illustrations for my children’s book series and each time his work is excellent.…' },
  { id: 'up-zoom', source: 'upwork', rating: 5, date: '2024-03-23', kind: 'Graphic design', name: 'Zoom backgrounds for a company', role: 'Upwork client',
    text: 'Great job! Completed the work in only a couple of days. Worked with me on a very custom project.' },
  { id: 'up-lectures', source: 'upwork', rating: 5, date: '2023-09-30', kind: 'Template design', name: 'Lecture promo template', role: 'Upwork client',
    text: 'Tanvir did a fantastic job on our project. Communication was easy, he was polite, helpful and knowledgeable. He advised me…' },
  { id: 'up-photoshop', source: 'upwork', rating: 5, date: '2024-01-12', kind: 'Photo editing', name: 'Product photo editing', role: 'Upwork client',
    text: 'Tanvir was excellent and very fast on photoshopping my photos. Very professionel and quite competent. I will definitely work with…' },
  { id: 'up-insta', source: 'upwork', rating: 5, date: '2024-04-02', kind: 'Ad design', name: 'Instagram ad image', role: 'Upwork client',
    text: 'Great job! Will hire again!' },
];

/** Questions clients ask before hiring. Shown on the home page and sent to search engines as FAQPage data. */
export const faq: { q: string; a: string }[] = [
  { q: 'What kind of videos do you make?',
    a: 'I make video ads for Facebook, Instagram, TikTok and YouTube, SaaS and product promos, explainers, event promos, motion graphics and short-form reels. I also edit full YouTube videos and other long videos, and design social creatives, thumbnails and banners.' },
  { q: 'Do you edit YouTube videos and other long videos?',
    a: `Yes. I edit the footage and add captions, on-screen graphics, colour and sound. The price is based on the length of the finished video, not your raw footage: ${usd(prices.minute)} per minute for the first ${longAfter} minutes, then ${usd(prices.longMinute)} per minute. For example, a 10-minute video costs ${usd(editPrice(10, prices))} on your first project with me.` },
  { q: 'How much does a video cost?',
    a: `For your first project with me, Shorts and Reels are ${usd(prices.short)} each, video editing is ${usd(prices.minute)} per finished minute (${usd(prices.longMinute)} for each minute after the first ${longAfter}), and a SaaS motion video is ${usd(prices.saas)} per project. These are discounted prices for new clients. From the second project on, the regular prices are ${usd(prices.regular.short)}, ${usd(prices.regular.minute)} (${usd(prices.regular.longMinute)} after ${longAfter} minutes) and ${usd(prices.regular.saas)}. Video ads and other motion graphics are quoted individually.` },
  { q: 'Are there any hidden charges?',
    a: `No. I confirm the full price in writing before any work starts. It includes editing, colour, sound, captions, ${rounds} rounds of changes, and exports for every platform you need. If you want something extra later, I tell you the cost before I start and you decide. If you hire me through Upwork, Upwork adds its own client fee.` },
  { q: 'How do I pay?',
    a: `If you hire me through Upwork, you pay through Upwork. If you hire me directly, we both sign a contract and you pay ${deposit}% before I start. The rest is due when you approve the video, and then I send the final files.` },
  { q: 'Can I hire you if I am outside Bangladesh?',
    a: 'Yes. I work remotely with clients around the world, either through Upwork or directly. I have freelanced on Upwork since 2022 and hold a 100% Job Success score there.' },
  { q: 'Which formats and sizes do you deliver?',
    a: 'I deliver vertical 9:16 for Reels, TikTok and Shorts, 16:9 for YouTube and websites, and 1:1 square for feeds. You receive an export for every platform you need, and source files on request.' },
  { q: 'Do you make videos in Bangla as well as English?',
    a: 'Yes. I edit and animate in both English and Bangla, including captions and on-screen text. Many of my e-commerce ads and reels are in Bangla.' },
  { q: 'How does a project work?',
    a: 'We start with your brief, audience and references. I write the hook and storyboard, then animate and edit the video with colour, sound and captions. You review it, I make your changes and then deliver the final files.' },
  { q: 'Which software do you use?',
    a: 'I use After Effects for motion graphics, Premiere Pro and DaVinci Resolve for editing and colour, and Photoshop, Illustrator and Figma for design.' },
  { q: 'How do I start a project with you?',
    a: 'Send a short brief through the contact form on this page, or hire me on Upwork. Tell me what the video is for, where it will run and when you need it. I will reply by email within 24 hours.' },
];
