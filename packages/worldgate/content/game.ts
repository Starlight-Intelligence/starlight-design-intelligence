import type { Stop } from '@/kit/game/road'
import type { Phase } from '@/kit/game/phase'
import type { Faction, Question } from '@/kit/game/quiz'
import type { Hero } from '@/kit/game/roster'
import type { Spec } from '@/kit/game/specs'
import type { CrestSpec } from '@/kit/brand/crest-parts'

/** Everything on the game site comes from this file. */
export const game = {
  name: 'Wyrmroot',
  studio: 'Nine Lanterns',
  crest: { heart: 'flame', frame: 'laurel', base: 'none' } satisfies CrestSpec,
  /** Change this on the day: announced, demo or launch. */
  phase: 'announced',
  line: 'The forest only keeps what you light.',
  about: 'A co-operative survival game for one to four players. The wood grows back every night, in a different shape, everywhere your lanterns do not reach.',
  nav: [
    { label: 'The company', href: '/game#company' },
    { label: 'Which lantern are you?', href: '/game#quiz' },
    { label: 'Devlog', href: '/game/devlog' },
    { label: 'Studio', href: '/game/studio' },
    { label: 'Press', href: '/game/press' },
  ],
}

export const phases: Phase[] = [
  { id: 'announced', name: 'Announcement', headline: 'Coming to PC in 2027', action: { label: 'Wishlist on Steam', href: '/game#wishlist' }, second: { label: 'Join a playtest', href: '/game#playtest' }, note: 'A wishlist sends you one email, on the day it is out.', stop: 1 },
  { id: 'demo', name: 'Demo week', headline: 'The first night is free to play', action: { label: 'Play the demo', href: '/game#wishlist' }, second: { label: 'Wishlist on Steam', href: '/game#wishlist' }, note: 'About ninety minutes. Your save carries over to the full game.', stop: 2 },
  { id: 'launch', name: 'Launch', headline: 'Out now on PC', action: { label: 'Buy on Steam', href: '/game#wishlist' }, second: { label: 'Read the patch notes', href: '/game/devlog' }, note: 'One purchase covers all four players in your house.', stop: 3 },
]

export const heroes: Hero[] = [
  { id: 'ash', name: 'Ash Calloway', role: 'The current', art: '/art/cast-weaver.webp', feel: 'a fighting game with the tempo turned up', story: 'Struck by the same storm four times. The fifth time she was waiting for it.', skills: [
    { name: 'Arc step', sigil: 'wave', does: 'Dash through a lantern to take its light with you for three seconds.' },
    { name: 'Hold the charge', sigil: 'eye', does: 'Stand still to build power. Standing still is the hard part.' },
    { name: 'Break', sigil: 'compass', does: 'Release everything at once. Every lantern near you goes out.' } ] },
  { id: 'bram', name: 'Bram Teller', role: 'The tracker', art: '/art/cast-warden.webp', feel: 'a detective story in the dark', story: 'He mapped the wood once. It took offence, and now it moves when he sleeps.', skills: [
    { name: 'Read the ground', sigil: 'compass', does: 'See where the forest will grow tonight, one patch at a time.' },
    { name: 'Trapline', sigil: 'key', does: 'Join two trees with light. Nothing crosses it quietly.' },
    { name: 'Old road', sigil: 'gate', does: 'Open a path that everyone can use, once.' } ] },
  { id: 'ione', name: 'Ione of the Roots', role: 'The listener', art: '/art/cast-oracle.webp', feel: 'conducting an orchestra that bites', story: 'She came out of the wood nine years after she went in, and had not aged, and would not say who had let her go.', skills: [
    { name: 'Ask nicely', sigil: 'tree', does: 'Turn a growing thing to your side until dawn.' },
    { name: 'Shared breath', sigil: 'moon', does: 'Two players share one health bar. It is larger than the sum.' },
    { name: 'Old name', sigil: 'book', does: 'Speak to a wyrm. It may answer.' } ] },
  { id: 'nine', name: 'Hollow Nine', role: 'The bulwark', art: '/art/cast-knight.webp', feel: 'being the wall everyone is glad of', story: 'A suit of armour that kept its post after the person inside had gone home.', skills: [
    { name: 'Stand', sigil: 'shield', does: 'Plant your spear. Friends behind you cannot be moved.' },
    { name: 'Lend', sigil: 'crown', does: 'Give a piece of your armour to someone else.' },
    { name: 'Remember', sigil: 'lamp', does: 'Fall, and your lantern stays lit until morning.' } ] },
]

export const factions: Faction[] = [
  { id: 'keepers', name: 'The Lanternkeepers', creed: 'One more night, and then the next.', about: 'You are the one who counts the oil. Groups with a keeper in them come home, and complain about the rules all the way back.', crest: { heart: 'tower', frame: 'rays', base: 'none' } },
  { id: 'rootbound', name: 'The Rootbound', creed: 'It was here first. Ask it.', about: 'You talk to things before you burn them. The forest has noticed, and it is deciding what to do about you.', crest: { heart: 'tree', frame: 'laurel', base: 'wave' } },
  { id: 'court', name: 'The Quiet Court', creed: 'We know what is under the wood.', about: 'You went off the path on purpose. You will find the best thing in the game, and you will be alone when you do.', crest: { heart: 'eye', frame: 'gate', base: 'stars' } },
]

export const questions: Question[] = [
  { ask: 'One lantern left, two paths. What do you do?', answers: [{ say: 'Stay put until dawn', sigil: 'shield', to: 'keepers' }, { say: 'Put it out and listen', sigil: 'tree', to: 'rootbound' }, { say: 'Take the darker path', sigil: 'moon', to: 'court' }] },
  { ask: 'You find a door in a tree.', answers: [{ say: 'Mark it on the map', sigil: 'compass', to: 'keepers' }, { say: 'Knock', sigil: 'gate', to: 'rootbound' }, { say: 'It opens for me. I do not mention it', sigil: 'key', to: 'court' }] },
  { ask: 'What do you carry that you do not need?', answers: [{ say: 'Spare oil', sigil: 'lamp', to: 'keepers' }, { say: 'A seed', sigil: 'tree', to: 'rootbound' }, { say: 'Somebody else’s letter', sigil: 'book', to: 'court' }] },
  { ask: 'The wyrm is asleep. Your friend sneezes.', answers: [{ say: 'I had a plan for this', sigil: 'crown', to: 'keepers' }, { say: 'Bless you, I say, to both', sigil: 'eye', to: 'rootbound' }, { say: 'I was already gone', sigil: 'wave', to: 'court' }] },
]

export const specs: Spec[] = [
  { part: 'System', minimum: 'Windows 10, 64-bit', recommended: 'Windows 11, 64-bit' },
  { part: 'Processor', minimum: 'Four cores at 3.0 GHz', recommended: 'Eight cores at 3.6 GHz' },
  { part: 'Memory', minimum: '8 GB', recommended: '16 GB' },
  { part: 'Graphics', minimum: '4 GB of video memory', recommended: '8 GB of video memory' },
  { part: 'Storage', minimum: '18 GB', recommended: '18 GB on a solid-state drive' },
  { part: 'Handhelds', minimum: 'Runs at 30 frames', recommended: 'Runs at 40 frames, text checked at arm’s length' },
]

export const roadmap: Stop[] = [
  { when: 'Autumn 2026', what: 'First closed playtest', note: 'Two hundred players, eleven thousand lanterns, one very lost horse.' },
  { when: 'Spring 2027', what: 'Playtest two, four players', note: 'Shared health, new wood, better doors.' },
  { when: 'Summer 2027', what: 'Free demo', note: 'The whole first night.' },
  { when: 'Late 2027', what: 'Launch on PC', note: 'We will name the day when we are sure of it.', now: 'The doors are open.' },
]

export const devlog = [
  { slug: 'doors', title: 'Why every door in the game now has an opinion', date: '12 December 2026', by: 'Mirela, design', body: [
    'In the first playtest, people ran past every door we made. They were good doors. They had hinges and everything.',
    'The trouble was that a door only did one thing: it opened. So we gave each one a small wish. Some want to be knocked on. One wants to be apologised to. Players now stop at a door for eleven seconds on average, up from two, and they argue about what it wants.',
    'It costs us nothing at run time, because a wish is one line of text and one check.' ] },
  { slug: 'light', title: 'Light that remembers where it has been', date: '21 November 2026', by: 'Tomas, engine', body: [
    'The rule of the game is that the wood regrows wherever you have not carried a light. For that to feel fair, the player has to see what the game remembers.',
    'We now paint every lit path onto a low resolution map of the forest and let it fade over one night. The ground glows faintly where you are still safe. It takes a third of a millisecond, and nobody has asked us how the rule works since.' ] },
  { slug: 'horse', title: 'We are keeping the horse', date: '2 November 2026', by: 'Everyone', body: [
    'It was a bug. The horse could not be lit, could not be lost and could not be ridden, and it turned up at every camp looking pleased. We fixed it on a Monday. By Wednesday we had one hundred and forty letters.',
    'The horse is back. It has a name now, and we are not telling you what it is.' ] },
]
