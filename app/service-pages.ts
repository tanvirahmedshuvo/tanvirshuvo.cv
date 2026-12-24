import { deposit, longAfter, prices, rounds, usd } from './data';

/** One page per main service at /services/<slug>/, so people searching for that service find its price, samples and answers. */
export type ServicePage = {
  slug: string; name: string; title: string; description: string; h1: string; lead: string;
  price: string; priceNote: string; amount?: number; unit?: string;
  get: [string, string][]; steps: [string, string][]; videos: string[]; videosNote: string; faq: { q: string; a: string }[];
};

const first = 'First-project price.';
const pay = `If you hire me directly, we both sign a contract, you pay ${deposit}% before I start and the rest when you approve the video. On Upwork, the contract and payment go through Upwork.`;

export const servicePages: ServicePage[] = [
  {
    slug: 'youtube-video-editing', name: 'YouTube video editing',
    title: `YouTube video editor for hire: ${usd(prices.minute)} per minute`,
    description: `Freelance YouTube video editor. Cutting, captions, graphics, colour and sound from ${usd(prices.minute)} per finished minute, with ${rounds} rounds of changes.`,
    h1: 'YouTube video editing',
    lead: 'Send me your raw footage and I return a finished YouTube video: the slow parts cut, captions and graphics added, colour and sound done. I edit talking-head videos, explainers, tutorials and other long videos, in English or Bangla.',
    price: `${usd(prices.minute)} per minute`, amount: prices.minute, unit: 'MIN',
    priceNote: `${first} After the first ${longAfter} minutes of a video, each minute costs ${usd(prices.longMinute)}. I count the finished video, not your raw footage.`,
    get: [
      ['A tighter cut', 'Pauses, repeats and slow parts removed, so the video keeps moving.'],
      ['Captions and graphics', 'Animated captions, titles and callouts where they help the viewer follow.'],
      ['Colour and sound', 'Colour corrected, voice cleaned up and music balanced under it.'],
      ['Exports', 'A 16:9 master for YouTube. Source files if you ask for them.'],
    ],
    steps: [
      ['Send the footage', 'Share your files with a link to a video whose style you like.'],
      ['I edit the video', 'I cut the story first, then add captions, graphics, colour and sound.'],
      ['You review it', `You watch the full video and can ask for ${rounds} rounds of changes.`],
      ['You upload it', 'I send the final file, ready for YouTube.'],
    ],
    videos: ['course-ad', 'skybuy', 'dspos', 'creator-edit'],
    videosNote: 'Talking-head, presenter and explainer edits, the same kind of work a YouTube video needs.',
    faq: [
      { q: 'How much does a 10-minute YouTube video cost?', a: `On your first project with me, a 10-minute video costs ${usd(longAfter * prices.minute + (10 - longAfter) * prices.longMinute)}: ${longAfter} minutes at ${usd(prices.minute)} and ${10 - longAfter} minutes at ${usd(prices.longMinute)}. From the second project on, the regular price is ${usd(prices.regular.minute)} per minute, then ${usd(prices.regular.longMinute)}.` },
      { q: 'Do I pay for the length of my raw footage?', a: 'No. The price is based on the length of the finished video, however much footage you send.' },
      { q: 'Can you turn my long video into Shorts?', a: `Yes. Shorts cut from your video cost ${usd(prices.short)} each on your first project, with vertical framing and captions.` },
      { q: 'Can you design the thumbnail too?', a: 'Yes, I design thumbnails in Photoshop. Tell me when you send the brief and I will include it in the written price.' },
    ],
  },
  {
    slug: 'saas-video', name: 'SaaS and product videos',
    title: `SaaS promo & product video maker: ${usd(prices.saas)} per project`,
    description: `SaaS promo and product launch videos with kinetic type and animated UI, ${usd(prices.saas)} per project on your first order. See the ProofWP and ReelsWP videos.`,
    h1: 'SaaS promo and product videos',
    lead: 'I make launch videos and promos for software: your interface rebuilt as animation, short lines of kinetic type and one clear message. I have made them for WooCommerce plugins, a POS system and an e-commerce platform.',
    price: `${usd(prices.saas)} per project`, amount: prices.saas,
    priceNote: `${first} The regular price from the second project on is ${usd(prices.regular.saas)}.`,
    get: [
      ['Script and storyboard', 'I write the hook and plan each scene before anything is animated.'],
      ['Animated interface', 'Your screens rebuilt in After Effects, so the camera can move through them.'],
      ['Kinetic type', 'Short on-screen lines that explain the product with the sound off.'],
      ['Every format', '16:9 for your website and YouTube, 9:16 and 1:1 for social media.'],
    ],
    steps: [
      ['Tell me the product', 'What it does, who it is for and what viewers should do next.'],
      ['Approve the script', 'You read the script and storyboard before I animate.'],
      ['I animate it', 'Interface, type, music and sound effects come together in one edit.'],
      ['Review and launch', `${rounds} rounds of changes, then the exports for each platform.`],
    ],
    videos: ['proofwp', 'reelwp', 'dspos', 'sky-returns'],
    videosNote: 'Launch videos and explainers for software and e-commerce products.',
    faq: [
      { q: 'How much does a SaaS video cost?', a: `A SaaS motion video is ${usd(prices.saas)} per project on your first project with me, and ${usd(prices.regular.saas)} from the second project on. I confirm the full price in writing before I start.` },
      { q: 'What do you need from me?', a: 'Your logo, brand colours, access to the product or clean screenshots, and a few sentences on who it is for.' },
      { q: 'Do you write the script?', a: 'Yes. I write the hook and the script, and you approve them before I start animating.' },
      { q: 'Can I get a vertical version for Reels?', a: 'Yes. I rebuilt the ProofWP launch video for 9:16, and I can do the same for yours. Tell me which formats you need in the brief.' },
    ],
  },
  {
    slug: 'video-ads', name: 'Video ads',
    title: 'Video ad editor for Facebook, Instagram, TikTok & YouTube',
    description: 'Freelance video ad editor for Facebook, Instagram, TikTok and YouTube. A hook in the first seconds, one clear offer, in English or Bangla. Free quote.',
    h1: 'Video ads for social media',
    lead: 'I script, edit and animate ads for Facebook, Instagram, TikTok and YouTube. Each ad opens on the viewer’s problem, shows one offer and tells people what to do next. Many of my ads are in Bangla, for online shops and services in Bangladesh.',
    price: 'Custom quote',
    priceNote: 'The price depends on the style, the length and the script. Your first project with me includes a discount.',
    get: [
      ['A hook', 'An opening written to stop the scroll in the first seconds.'],
      ['Presenter or motion', 'I cut presenter footage with graphics, or build the whole ad in motion graphics.'],
      ['Readable on mute', 'Captions and on-screen text carry the message when the sound is off.'],
      ['Ad sizes', '9:16, 1:1 and 16:9 exports for the places your ad will run.'],
    ],
    steps: [
      ['Share the offer', 'The product, the audience and the action you want people to take.'],
      ['Approve the script', 'You read the hook and script before I edit.'],
      ['I edit the ad', 'Footage, graphics, captions, music and sound.'],
      ['Review and publish', `${rounds} rounds of changes, then files ready to upload to your ad account.`],
    ],
    videos: ['praava', 'dspos', 'sky-courier', 'unipass'],
    videosNote: 'Ads for health care, software, e-commerce and education.',
    faq: [
      { q: 'How much does a video ad cost?', a: `I quote each ad, because a presenter edit and a fully animated ad take different amounts of work. You get the full price in writing before I start, and ${rounds} rounds of changes are included.` },
      { q: 'Do you make ads in Bangla?', a: 'Yes. I make ads in Bangla and in English, including the script, captions and on-screen text.' },
      { q: 'Do you run the ad campaign too?', a: 'No. I make the video and the ad creatives. You or your marketing team set up and run the campaign.' },
      { q: 'How do I pay?', a: pay },
    ],
  },
  {
    slug: 'reels-editing', name: 'Reels, Shorts and TikTok editing',
    title: `Reels, Shorts & TikTok video editor: ${usd(prices.short)} per video`,
    description: `Short-form video editor for Instagram Reels, YouTube Shorts and TikTok. Hooks, animated captions, graphics and sound for ${usd(prices.short)} per video.`,
    h1: 'Reels, Shorts and TikTok editing',
    lead: 'Vertical videos edited for the first three seconds. I find the strongest opening in your footage, cut everything that slows it down and add word-by-word captions, graphics and sound.',
    price: `${usd(prices.short)} per video`, amount: prices.short,
    priceNote: `${first} The regular price from the second project on is ${usd(prices.regular.short)}.`,
    get: [
      ['A strong opening', 'The best line or shot moved to the first seconds.'],
      ['Animated captions', 'Word-by-word captions in your brand colours, readable on mute.'],
      ['Graphics and B-roll', 'Pop-ups, icons and cutaways that show what you are saying.'],
      ['9:16 export', 'One file that works on Reels, Shorts and TikTok.'],
    ],
    steps: [
      ['Send your clip', 'Raw phone or camera footage is fine.'],
      ['I find the hook', 'I choose the opening and cut the rest around it.'],
      ['You review it', `You watch the finished video and can ask for ${rounds} rounds of changes.`],
      ['You post it', 'I send the vertical file, ready to upload.'],
    ],
    videos: ['sky-oneclick', 'expo-billboard', 'proofwp-reel', 'goals-edit'],
    videosNote: 'Vertical reels with presenters, motion graphics and event footage.',
    faq: [
      { q: 'How much does it cost to edit a Reel or Short?', a: `${usd(prices.short)} for each video on your first project with me, and ${usd(prices.regular.short)} from the second project on. The price includes captions, graphics, sound and ${rounds} rounds of changes.` },
      { q: 'Can you cut several Reels from one long video?', a: `Yes. Send the full video and I pick the moments that work on their own. Each finished Reel is ${usd(prices.short)} on your first project.` },
      { q: 'Will the same file work on Instagram, YouTube and TikTok?', a: 'Yes. All three use 9:16, so one export works on each of them. I keep text away from the edges, where the app buttons sit.' },
      { q: 'What makes a good hook?', a: 'A question the viewer already has, a number, or a sentence they want to hear the end of. My free game, Spot the hook, shows five real examples.' },
    ],
  },
];

/** The service page that fits a video. */
export const serviceOfVideo = (cat: string, vertical: boolean) =>
  servicePages.find(s => s.slug === (cat === 'saas' ? 'saas-video' : cat === 'ads' ? 'video-ads' : vertical ? 'reels-editing' : 'youtube-video-editing'))!;
