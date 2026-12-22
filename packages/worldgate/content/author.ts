import type { Draft } from '@/kit/book/draft-progress'
import type { Edition } from '@/kit/book/editions'
import type { OrderedBook, ReadingPath } from '@/kit/book/reading-order'
import type { CrestSpec } from '@/kit/brand/crest-parts'
import type { CodexEntry } from '@/kit/world/codex'
import type { Person } from '@/kit/world/lineage'
import type { Place, Route } from '@/kit/world/map'
import type { World } from '@/kit/world/slice'

/** Everything on the author site comes from this file. Replace it with your own world. */
export const author = {
  name: 'Odile Brandt',
  series: 'The Tidewright Books',
  crest: { heart: 'tower', frame: 'gate', base: 'wave' } satisfies CrestSpec,
  nav: [
    { label: 'Books', href: '/author#books' },
    { label: 'The world', href: '/author/world' },
    { label: 'About', href: '/author/about' },
    { label: 'Press', href: '/author/press' },
  ],
}

export const steps = ['New here', 'The Falling Country', 'A Debt of Rivers']

export const books: (OrderedBook & { number: string; when: string; pages: number; blurb: string[]; hook: string; sample?: { chapter: string; paragraphs: string[] }; stores: { name: string; href: string }[] })[] = [
  {
    slug: 'the-falling-country', number: 'Book one', title: 'The Falling Country', author: 'Odile Brandt', relic: '/art/relic-portal.webp', cloth: '#141c46', href: '/author/books/the-falling-country',
    line: 'An apprentice hears the sea slip, and nobody believes her.', when: 'March 2024', pages: 448,
    hook: 'Three hundred years ago they lifted the sea into the sky. It is getting heavy.',
    blurb: [
      'Hallow has no coast. Its people hung the ocean overhead to end a flood, and every day since, the tidewrights have climbed the Stair to hold it there.',
      'Sabel Orrin is the worst apprentice in forty years. She is also the only one who hears it when the water starts to slip.',
      'To prove it she needs a captain who owes everyone money, a map drawn by a liar, and the one name no tidewright is allowed to say.',
    ],
    sample: {
      chapter: 'Chapter one, in which it rains salt',
      paragraphs: [
        'The first thing they teach you on the Stair is not to look up. The second thing is how to look up without being seen to do it, and it was the second thing I was good at.',
        'So I saw it before the bells did. A seam in the underside of the sea, no longer than my arm, where the light came through green instead of blue. A herring fell out of it. It dropped past me, turning over and over, looking about as surprised as I was.',
        '“Orrin,” said Master Teague, without turning round. “Are you looking up?”',
        '“No, Master.”',
        '“What colour is it?”',
        'I thought about lying. I was a very good liar at sixteen; it was the only trade I had finished learning. But the herring was still falling, and it had four hundred feet to go, and it seemed to me that something ought to be honest that morning.',
        '“Green,” I said.',
        'He put down his hook. In nine years I had never seen him put down his hook.',
      ],
    },
    stores: [{ name: 'Your local bookshop', href: '#stores' }, { name: 'Ebook', href: '#stores' }, { name: 'Audiobook', href: '#stores' }],
  },
  {
    slug: 'a-debt-of-rivers', number: 'Book two', title: 'A Debt of Rivers', author: 'Odile Brandt', relic: '/art/relic-glass.webp', cloth: '#3a1b4d', href: '/author/books/a-debt-of-rivers',
    line: 'The sea wants its rivers back, and it has kept a list.', when: 'May 2025', pages: 512,
    hook: 'Every river on Hallow was borrowed. The lender has arrived.',
    blurb: [
      'The Stair held, at a price nobody has read yet. One by one the rivers of Hallow turn round and begin to run uphill.',
      'Sabel is a tidewright now, with a hook of her own and a name people whisper. Captain Verrault has a new ship and an old warrant. Between them is a contract three hundred years overdue.',
    ],
    stores: [{ name: 'Your local bookshop', href: '#stores' }, { name: 'Ebook', href: '#stores' }, { name: 'Audiobook', href: '#stores' }],
  },
  {
    slug: 'the-last-dry-season', number: 'Book three', title: 'The Last Dry Season', author: 'Odile Brandt', relic: '/art/relic-moon.webp', cloth: '#0d3b40', href: '/author/books/the-last-dry-season', status: 'Out 14 October 2027',
    line: 'Someone has to let go first.', when: '14 October 2027', pages: 560,
    hook: 'The sea is coming home. Someone has to choose where it lands.',
    blurb: [
      'There is one season left in which Hallow can be walked across. Sabel Orrin means to walk it, end to end, and ask every town the same question.',
      'The last of the Tidewright Books.',
    ],
    stores: [{ name: 'Pre-order in print', href: '#stores' }, { name: 'Pre-order the ebook', href: '#stores' }],
  },
]

export const paths: ReadingPath[] = [
  { id: 'told', name: 'As it was told', why: 'Start here if you like to find things out when Sabel does.', order: ['the-falling-country', 'a-debt-of-rivers', 'the-last-dry-season'] },
  { id: 'happened', name: 'As it happened', why: 'For a second reading. The opening of A Debt of Rivers takes place nine years before book one.', order: ['a-debt-of-rivers', 'the-falling-country', 'the-last-dry-season'] },
]

export const drafts: Draft[] = [
  { title: 'The Last Dry Season', stage: 'Copy edit', done: 31, total: 44, unit: 'chapters', updated: '18 December' },
  { title: 'Salt for the Ferryman, a novella', stage: 'First draft', done: 21400, total: 35000, unit: 'words', updated: '20 December' },
]

export const editions: Edition[] = [
  { name: 'Hardback', price: '€24', when: '14 October 2027', href: '/author/books/the-last-dry-season#stores', action: 'Pre-order hardback', has: { 'Map endpapers': true, 'Signed by the author': false, 'Sprayed edges': false, 'New short story': false, 'Your name in the book': false } },
  { name: 'Tidewright edition', price: '€49', when: 'Ships October 2027', href: '/author/books/the-last-dry-season#stores', action: 'Reserve this edition', has: { 'Map endpapers': 'In foil', 'Signed by the author': true, 'Sprayed edges': 'Sea to sky', 'New short story': true, 'Your name in the book': false } },
  { name: 'Patron edition', price: '€140', when: 'Ships November 2027', href: '/author/books/the-last-dry-season#stores', action: 'Become a patron', has: { 'Map endpapers': 'In foil', 'Signed by the author': 'With a line of your choice', 'Sprayed edges': 'Painted by hand', 'New short story': true, 'Your name in the book': true } },
]
export const editionRows = ['Map endpapers', 'Signed by the author', 'Sprayed edges', 'New short story', 'Your name in the book']

export const places: Place[] = [
  { id: 'hallowmere', name: 'Hallowmere', sigil: 'crown', x: 500, y: 250, rx: 128, ry: 78, seed: 11, note: 'The high city. Every roof is slate, because every roof has been rained on by an ocean.' },
  { id: 'stair', name: 'The Stair', sigil: 'gate', x: 725, y: 170, rx: 72, ry: 46, seed: 23, note: 'Nine thousand steps and one rule: do not look up.' },
  { id: 'orchard', name: 'Low Orchard', sigil: 'tree', x: 262, y: 176, rx: 92, ry: 54, seed: 37, note: 'Pears grow here upside down. Nobody has asked them to stop.' },
  { id: 'kettle', name: 'Kettle Isle', sigil: 'lamp', x: 214, y: 418, rx: 82, ry: 50, seed: 41, note: 'A free port, in the sense that nothing there is free and everyone is trying to leave.' },
  { id: 'saltless', name: 'Saltless', sigil: 'glass', x: 742, y: 420, rx: 98, ry: 56, seed: 59, after: 1, note: 'The town the tidewrights took off their maps.' },
  { id: 'brine', name: 'The Brine Gate', sigil: 'key', x: 470, y: 482, rx: 74, ry: 42, seed: 67, after: 2, note: 'Where the contract was signed. The ink has not dried.' },
]
export const routes: Route[] = [
  { from: 'orchard', to: 'hallowmere', name: 'The pear road' },
  { from: 'hallowmere', to: 'stair', name: 'The apprentice walk' },
  { from: 'kettle', to: 'orchard', name: 'The ferry' },
  { from: 'hallowmere', to: 'saltless', name: 'The road that is not there', after: 1 },
  { from: 'saltless', to: 'brine', name: 'The river that runs uphill', after: 2 },
  { from: 'kettle', to: 'brine', name: 'Verrault’s crossing', after: 2 },
]

export const codex: CodexEntry[] = [
  { id: 'sabel', name: 'Sabel Orrin', kind: 'Person', sigil: 'wave', see: ['teague', 'stair', 'hook'], layers: [
    { after: 0, text: 'An apprentice on the Stair, sixteen when the story starts. She hears the sea move, which is not one of the skills on the examination.' },
    { after: 1, text: 'She held the seam alone for one night with a borrowed hook. The guild gave her a rank and told her not to discuss it.' },
    { after: 2, text: 'Her mother signed the renewal of the contract. Sabel is the security on the loan.' },
  ] },
  { id: 'verrault', name: 'Captain Joss Verrault', kind: 'Person', sigil: 'compass', see: ['kettle', 'sabel'], layers: [
    { after: 0, text: 'Master of the ferry at Kettle Isle. He owes money in every town on the map and has therefore learned the roads very well.' },
    { after: 2, text: 'He was the clerk who hid the contract. He has spent nine years pretending he cannot read.' },
  ] },
  { id: 'teague', name: 'Master Teague', kind: 'Person', sigil: 'eye', see: ['sabel', 'hook'], layers: [
    { after: 0, text: 'Forty years on the Stair. He has never been seen to put down his hook.' },
    { after: 1, text: 'He puts it down in chapter one, and does not pick it up again.' },
  ] },
  { id: 'lender', name: 'The Lender', kind: 'Person', sigil: 'glass', after: 2, see: ['contract', 'sabel'], layers: [
    { after: 2, text: 'It arrives as rain. It is polite, it has a list, and it remembers the name of every river it lent.' },
  ] },
  { id: 'stair', name: 'The Stair', kind: 'Place', sigil: 'gate', see: ['teague'], layers: [
    { after: 0, text: 'A tower of nine thousand steps under the lowest part of the sea. Tidewrights climb it at every turn of the tide to hook the water back into place.' },
    { after: 1, text: 'The lowest hundred steps are older than the lifting. Someone was already climbing up to something.' },
  ] },
  { id: 'kettle', name: 'Kettle Isle', kind: 'Place', sigil: 'lamp', see: ['verrault'], layers: [
    { after: 0, text: 'The smuggling port. Named for the noise the water makes going up past it.' },
  ] },
  { id: 'saltless', name: 'Saltless', kind: 'Place', sigil: 'glass', after: 1, see: ['contract'], layers: [
    { after: 1, text: 'A whole town, missing from the guild maps since the year of the lifting. Its wells taste of nothing at all.' },
    { after: 2, text: 'It was the first repayment.' },
  ] },
  { id: 'lifting', name: 'The lifting', kind: 'Event', sigil: 'moon', see: ['stair', 'contract'], layers: [
    { after: 0, text: 'Three hundred years ago the tidewrights ended a flood by hanging the sea in the sky. Schoolchildren sing about it. The song has a verse that teachers skip.' },
    { after: 1, text: 'The skipped verse is a receipt.' },
    { after: 2, text: 'The sea was not lifted. It was lent, and the rivers were lent with it.' },
  ] },
  { id: 'contract', name: 'The contract', kind: 'Thing', sigil: 'book', after: 1, see: ['lifting'], layers: [
    { after: 1, text: 'A page found under the lowest step, in ink that is still wet.' },
    { after: 2, text: 'Three hundred years, renewable once, with a child of the Orrin line held as security.' },
  ] },
  { id: 'hook', name: 'A tidewright’s hook', kind: 'Thing', sigil: 'key', see: ['teague', 'stair'], layers: [
    { after: 0, text: 'Bronze, as long as a forearm, given on the day you pass. It holds water because it was never told that it cannot.' },
  ] },
]

export const family: Person[] = [
  { id: 'isaure', name: 'Isaure Orrin', note: 'First tidewright', row: 0, col: 1.5 },
  { id: 'maud', name: 'Maud Orrin', note: 'Keeper of the Stair', row: 1, col: 0.6, parents: ['isaure'] },
  { id: 'corin', name: 'Corin Orrin', note: 'Lost at sea', row: 1, col: 2.4, parents: ['isaure'] },
  { id: 'ysolde', name: 'Ysolde Orrin', note: 'Signed the renewal', row: 2, col: 0.6, parents: ['maud'], after: 2 },
  { id: 'teague', name: 'Master Teague', note: 'Corin’s son', row: 2, col: 2.4, parents: ['corin'], parentsAfter: 1 },
  { id: 'sabel', name: 'Sabel Orrin', note: 'Ysolde’s daughter', row: 3, col: 1.5, parents: ['ysolde'], parentsAfter: 2 },
]

/** The whole story world. Only server code should import this. Pages get a slice of it. */
export const world: World = { codex, places, routes, family }

export const bios = {
  short: 'Odile Brandt writes fantasy about debts, tides and stubborn apprentices. She lives in Antwerp with a barometer she does not trust.',
  long: 'Odile Brandt is the author of The Tidewright Books, a trilogy about a country that hung its ocean in the sky and the people who hold it there. She trained as a marine surveyor and spent eleven years measuring harbours before she wrote about one that floats. The Last Dry Season, the final book, is out in October 2027. She lives in Antwerp with a barometer she does not trust.',
}
