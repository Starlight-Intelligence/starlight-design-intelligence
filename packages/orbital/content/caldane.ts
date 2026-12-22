import type { Finding, Page } from '../kit/site/Passage'
import type { Stage } from '../kit/site/Stages'

/** Caldane is a made-up company. It exists to show the kit with believable content and no invented proof. */
export const NAME = 'Caldane'
export const PLACES = [
  { href: '/company/product/', label: 'How it works' },
  { href: '/company/pricing/', label: 'Pricing' },
  { href: '/company/about/', label: 'Company' },
  { href: '/private/', label: 'Private office' },
]
export const ACTION = { href: '/company/contact/', label: 'Ask for a desk' }

export const FOOTER = [
  { title: 'Desk', places: [{ href: '/company/product/', label: 'How it works' }, { href: '/company/pricing/', label: 'Pricing' }, { href: '/workspace/', label: 'Open the workspace' }] },
  { title: 'Company', places: [{ href: '/company/about/', label: 'About' }, { href: '/private/', label: 'Private office' }, { href: '/company/contact/', label: 'Contact' }] },
]

export const STAGES: Stage[] = [
  { name: 'Ask', state: 'ready', label: 'Ready for a question', text: 'Write the question the way you would to a colleague. The desk answers with a plan, the files it will open and what it expects to cost. Nothing starts until you have seen that.' },
  { name: 'Read', state: 'working', progress: 0.42, label: 'Reading', text: 'Agents open the files, the registers and the news. You do not have to watch. Every passage they keep is kept with its page and the date it was read.' },
  { name: 'Draft', state: 'working', progress: 0.94, label: 'Drafting', text: 'The answer comes first and the reasoning under it, together with the letter, memo or booking that would act on it.' },
  { name: 'Check', state: 'checking', label: 'Being checked', text: 'A second reader who did not see the work being made tries to break it. What it corrects is listed. Change anything afterwards and the check is marked out of date.' },
  { name: 'Sign', state: 'needs-you', label: 'Waiting for you', text: 'Sending, paying and signing wait for you. You approve the exact text in front of you. If one word changes, it has to ask again.' },
]

export const FINDINGS: Finding[] = [
  { id: 'cap', text: 'The rent may go up by 3.0% a year at most', how: 'Quoted from one clause', at: ['6.3'] },
  { id: 'notice', text: 'Notice has to arrive by 31 January 2027', how: 'Quoted from one clause', at: ['14.2'] },
  { id: 'repair', text: 'The landlord pays for the roof, you pay for the floors', how: 'Read from two clauses together', at: ['9.1', '9.4'] },
]

export const PAGE: Page = {
  title: 'Lease agreement',
  note: 'Studio, Rotterdam',
  clauses: [
    { id: '6.3', n: '6.3', text: 'The rent is adjusted each January by the consumer price index, up to a maximum of 3.0 percent.' },
    { id: '6.4', n: '6.4', text: 'Service costs are settled once a year against the amounts actually paid by the landlord.' },
    { id: '9.1', n: '9.1', text: 'The landlord keeps the roof, the outer walls and the shared installations in good repair.' },
    { id: '9.4', n: '9.4', text: 'The tenant keeps the floors, the inner doors and the lighting of the unit in good repair.' },
    { id: '14.1', n: '14.1', text: 'This lease runs until 31 March 2027 and may be renewed in writing by both parties.' },
    { id: '14.2', n: '14.2', text: 'Either party may end the lease on 31 March 2027. Notice must arrive by registered post no later than 31 January 2027.' },
  ],
  foot: 'Page 7 of 22. Read 9 December 2026',
}

export const LIMITS = [
  { title: 'Without asking', items: ['Opens the files you shared', 'Searches public registers and the news', 'Does the sums and shows the working', 'Drafts letters, memos and comparisons', 'Keeps notes that you can read and delete'] },
  { title: 'Only after your yes', items: ['Sends or posts anything', 'Spends past the limit you set', 'Books, orders or signs', 'Writes to someone for the first time'] },
  { title: 'Never', items: ['Works from a file you did not share', 'Calls its own work checked', 'Hides what it could not find', 'Keeps a note you deleted'] },
]
