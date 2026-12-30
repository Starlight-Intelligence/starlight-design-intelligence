/** The words of Starlight's own page about the kit. Counts are worked out from the parts list, never typed. */
export const VOICES = [
  { id: 'meridian', name: 'Midnight', full: 'Midnight Meridian', use: 'For a product and its launch.', ground: '#04070e' },
  { id: 'porcelain', name: 'Porcelain', full: 'Porcelain Eclipse', use: 'For an institution or a private client.', ground: '#efede7' },
  { id: 'first-light', name: 'First light', full: 'First Light', use: 'For one person and their own name.', ground: '#ecdacb' },
] as const
export type VoiceId = (typeof VOICES)[number]['id']

export const PLACES = [
  { href: '/#working', label: 'Watch it work' },
  { href: '/#looks', label: 'Looks' },
  { href: '/#sites', label: 'Sites' },
  { href: '/docs/', label: 'Docs' },
]
/**
 * The list opens when it has somewhere to store an address and a page that says what happens to it.
 * Until both are set the page asks for nothing. The counts need their own address, and stay off without it.
 */
export const LIST = { endpoint: process.env.NEXT_PUBLIC_ORBITAL_LIST, privacy: process.env.NEXT_PUBLIC_ORBITAL_PRIVACY }
export const OPEN = !!LIST.endpoint && !!LIST.privacy
export const COUNTS = process.env.NEXT_PUBLIC_ORBITAL_COUNTS
export const ACTION = OPEN ? { href: '/#list', label: 'Join the list' } : { href: '/#name', label: 'See it with your name' }

export const FIRST = {
  title: 'The interface kit for AI agents that ask first',
  before: 'Build AI that people trust at first sight',
  text: 'Approvals, sources, costs and errors, already designed and tested. With five finished sites around them, in React code you own.',
}

/** The words in front of the ring, further down the page. */
export const THROUGH = {
  title: 'Watch an agent work',
  text: 'Scroll through the ring. Behind it an agent reads a sample lease, shows where each answer comes from, and stops to ask you.',
}

/** What people have to see before they trust an agent. Each heading stands over the part that shows it. */
export const PROOF = ['It reads every page', 'It shows you the line', 'It waits for your yes'] as const

export const SITES = {
  company: { href: '/company/', name: 'Company', title: 'Your company site', text: 'Home, product, pricing, about and contact. The product runs on the first page.', open: 'Open the company', alt: 'The Caldane home page. The headline Know before you sign is threaded through a glass ring on a dark ground.' },
  workspace: { href: '/workspace/', name: 'Workspace', title: 'The app behind it', text: 'Questions, sources, letters and approvals, for people and agents together.', open: 'Open the workspace', alt: 'The Caldane workspace. A list of questions, an answer with its sources, and a letter with an approval in front of it.' },
  private: { href: '/private/', name: 'Private office', title: 'A private office', text: 'The light moves through one day and stops at the page that needs a signature.', open: 'Open the private office', alt: 'Caldane Private. Window light falls across a porcelain disc, with one unsigned page on the ledge.' },
  founder: { href: '/founder/', name: 'Founder', title: 'A page of your own', text: 'A letter that answers. Readers ask, and the line that replies lights up.', open: 'Open the founder’s page', alt: 'The site of Mara Elzinga. A serif headline on warm paper beside a clear glass ring.' },
  docs: { href: '/docs/', name: 'Docs', title: 'Docs with everything running', text: 'Every part, live, in all three looks, beside the code that made it.', open: 'Open the docs', alt: 'A documentation page showing a working part, with its code beside it.' },
}

export const HOLDS = [
  { state: 'verified', say: 'Checked by someone else', how: 'An agent that says it is done gets one ring. The second ring needs a second reader, and it goes away when the work changes.' },
  { state: 'paused', say: 'Stopped at your limit', how: 'You set what a question may cost. At the limit it keeps what it has and asks.' },
  { state: 'interrupted', say: 'Honest when the connection drops', how: 'It names what nobody knows yet, and looks that up before it tries again.' },
] as const

export const TERMS = [
  { title: 'You get', items: ['The code, copied into your project', 'Three looks for CSS, Tailwind and Figma', 'The agent parts, with their tests', 'Five sites, and twelve questions that make them yours', 'A sign-up list, visitor counts and tests between two versions', 'The films, and the scenes they came from'] },
  { title: 'You bring', items: ['Your agents, through one adapter', 'A server that checks each approval', 'Your name and your own mark'] },
  { title: 'Not included', items: ['Charts, tables and text editors', 'Sign-in, payment and booking', 'Models, keys and databases'] },
]

export const ASKED = [
  { q: 'What can I use in the product I already have?', a: 'Any part by itself. Choose above what you need to do, and you see the files, how long they are and the one command that adds them. The styles sit in layers, so your own always win.' },
  { q: 'Do I own the code?', a: 'It is copied into your project and every line is yours to change. It stands on React, and on Vercel’s UI SDK for the controls. No script of ours runs on your site.' },
  { q: 'Will my site look like everyone else’s?', a: 'You choose the look, the type and the light, and the scene files come with it. Change the glass or the angle, render again, and the film is yours alone.' },
  { q: 'Does it work with the agents I already have?', a: 'Yes, through one adapter. The one for the Vercel AI SDK is included, and the contract behind it is plain TypeScript that any other agent can fill.' },
  { q: 'Can I try it without a model?', a: 'Every sample runs without one. The cases are scripted, so you can design and test each moment, including the bad ones, before you connect anything.' },
  { q: 'May I use the four-pointed star?', a: 'No, that is Starlight’s own mark. The ring, the pearl, the scenes and the films are there for you.' },
  { q: 'When can I buy it?', a: 'It is not on sale yet. The licence and the price are being decided. Until then every page and every part is open for you to judge.' },
]
