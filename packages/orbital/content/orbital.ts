/** The words of Starlight's own page about the kit. Counts are worked out from the parts list, never typed. */
export const VOICES = [
  { id: 'meridian', name: 'Midnight', full: 'Midnight Meridian', use: 'For a product, and for work in progress.', ground: '#04070e', art: { src: '/orbital/art/midnight', sizes: [760, 1254], width: 1254, height: 1254 } },
  { id: 'porcelain', name: 'Porcelain', full: 'Porcelain Eclipse', use: 'For an institution, and for private rooms.', ground: '#efede7', art: { src: '/orbital/art/porcelain', sizes: [720, 1122], width: 1122, height: 1402 } },
  { id: 'first-light', name: 'First light', full: 'First Light', use: 'For one person speaking in their own name.', ground: '#ecdacb', art: { src: '/orbital/art/paper', sizes: [720, 1122], width: 1122, height: 1402 } },
] as const
export type VoiceId = (typeof VOICES)[number]['id']

export const PLACES = [
  { href: '/#sites', label: 'Sites' },
  { href: '/#yes', label: 'Approval' },
  { href: '/#box', label: 'In the box' },
  { href: '/docs/', label: 'Docs' },
]
export const ACTION = { href: '/docs/', label: 'Read the docs' }

export const SITES = {
  company: { href: '/company/', title: 'A company that sells careful work', text: 'Caldane is a research desk staffed by agents. Five pages, with the product running on the first one, a price you can work out yourself, and a form that asks for one question.', open: 'Open the company site', alt: 'The Caldane home page. The headline Read everything, sign once is threaded through a blue glass ring on a dark ground.' },
  workspace: { href: '/workspace/', title: 'A desk that people and agents share', text: 'Questions are sorted by who has to act. The answer keeps its sources beside it, and the letter waits under glass until somebody decides.', open: 'Open the workspace', alt: 'The Caldane workspace. A list of questions, an answer with its sources, and a letter with an approval sheet in front of it.' },
  private: { href: '/private/', title: 'A private office', text: 'The same desk for one family, set on ivory and spoken quietly. A week from their side, and one sheet to sign.', open: 'Open the private office', alt: 'Caldane Private. A condensed headline on ivory beside a white glass ring that casts its shadow on a wall.' },
  founder: { href: '/founder/', title: 'A founder with something to say', text: 'One letter in a serif, on champagne paper. Ask it a question and the line that answers lights up.', open: 'Open the founder site', alt: 'The site of Mara Elzinga. A serif headline on a warm ground beside a clear glass lens.' },
  docs: { href: '/docs/', title: 'Documentation that runs', text: 'Every part works on its own page in all three voices, next to the code that made it and a line on when to leave it out.', open: 'Open the docs', alt: 'A documentation page showing a working part, with its code beside it.' },
}

export const HOLDS = [
  { say: 'Checked means checked by someone else', how: 'When an agent says it is done, you see that as its own word. When the work changes after a check, the check goes out of date by itself.' },
  { say: 'An estimate is drawn as an estimate', how: 'Expected, measured and allowed are three different marks. Work stops at the limit you set, keeps what it has, and asks.' },
  { say: 'After a break, it says what nobody knows', how: 'If the line drops while a letter is on its way, the desk names what is unconfirmed and looks it up before it tries again.' },
]

export const TERMS = [
  { title: 'What you get', items: ['The code itself, copied into your project', 'Three voices as variables for CSS, Tailwind and Figma', 'An agent layer with a typed contract and its tests', 'Every sample site, down to the words', 'The scene files behind the glass, ready to render again'] },
  { title: 'What you bring', items: ['Your agents, through an adapter. One for the Vercel AI SDK is included', 'A server that checks the fingerprint before it acts', 'Your name, your words and your own mark'] },
  { title: 'Left out on purpose', items: ['Charts, data tables and text editors, which others do better', 'Sign-in, payment and booking, which belong to a sister kit', 'A model, a key or a database. The samples run without them'] },
]
