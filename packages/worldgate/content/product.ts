import type { CrestSpec } from '@/kit/brand/crest-parts'
import type { Duty } from '@/kit/product/mandate'
import type { Plan } from '@/kit/product/pricing'
import type { RunStep } from '@/kit/product/run-log'

/** Everything on the AI product site comes from this file. */
export const product = {
  name: 'Wardline',
  crest: { heart: 'blade', frame: 'shield', base: 'none' } satisfies CrestSpec,
  line: 'It takes the night shift. You read what happened over breakfast.',
  about: 'Wardline is an agent that watches your deployments after hours. It fixes what you have allowed it to fix, asks about the rest, and leaves a handover with the evidence.',
  nav: [
    { label: 'A night’s work', href: '/product#night' },
    { label: 'What it may do', href: '/product#mandate' },
    { label: 'Pricing', href: '/product/pricing' },
    { label: 'About', href: '/product/about' },
  ],
}

export const night: RunStep[] = [
  { at: '23:42', did: 'Noticed checkout getting slower', detail: 'Response time went from 180 to 940 milliseconds in six minutes. No deployment was running.', sigil: 'eye', evidence: 'p95 checkout  23:36  182 ms\np95 checkout  23:42  941 ms\nerror rate    0.0 %' },
  { at: '23:44', did: 'Found the cause', detail: 'A scheduled report had locked the orders table.', sigil: 'compass', evidence: 'lock  relation=orders  mode=ShareLock  held_by=report_weekly  waited=341 s' },
  { at: '23:45', did: 'Paused the report', detail: 'Pausing jobs is on the list you allowed. Checkout recovered in forty seconds.', sigil: 'shield' },
  { at: '02:10', did: 'Asked to roll back the search release', detail: 'Two errors in every hundred searches. It sent you one message and kept watch.', sigil: 'lamp', kind: 'asked' },
  { at: '02:14', did: 'Rolled back after Dana said yes', detail: 'The approval covered that one release and nothing else.', sigil: 'key', kind: 'asked', evidence: 'approved_by=dana  scope=search@4.18.0->4.17.2  at=02:13:51' },
  { at: '04:30', did: 'Did not touch the certificate', detail: 'It expires in nine days. Renewing certificates is on your never list, so it wrote it down for you.', sigil: 'moon', kind: 'refused' },
  { at: '07:00', did: 'Wrote the handover', detail: 'Three things happened, one needs you, and the report job wants a better hour.', sigil: 'book' },
]

export const duties: Duty[] = [
  { id: 'pause', name: 'Pause background jobs', about: 'Stops a job that is hurting live traffic, and restarts it after.', start: 'alone' },
  { id: 'restart', name: 'Restart a service', about: 'One at a time, with a health check in between.', start: 'alone' },
  { id: 'rollback', name: 'Roll back a release', about: 'Returns to the last version that was healthy.', start: 'ask' },
  { id: 'scale', name: 'Add more machines', about: 'Costs money, so it carries a ceiling you set.', start: 'ask' },
  { id: 'certs', name: 'Renew certificates', about: 'It will always tell you when one is close to running out.', start: 'never' },
  { id: 'delete', name: 'Delete data', about: 'No setting turns this off.', start: 'ask', locked: true },
]

export const plans: Plan[] = [
  { name: 'Lantern', for: 'One team that wants to sleep.', base: 49, each: 6, included: 5, has: ['Watches every night', 'Written handover', 'Approvals by message'], action: { label: 'Try Lantern for a month', href: '/product#start' } },
  { name: 'Watchtower', for: 'Several teams on one rota.', base: 190, each: 4, included: 30, has: ['Everything in Lantern', 'Rota and escalation', 'Its own limits for each team', 'A record you can export'], action: { label: 'Try Watchtower for a month', href: '/product#start' } },
]

export const questions = [
  { q: 'What does it do when it is not sure?', a: 'It asks, once, with the evidence attached. If nobody answers it keeps watching and does nothing that cannot be undone.' },
  { q: 'Can it act on something it read in a log?', a: 'No. Logs are evidence. Its instructions come from the list you set and from the people on the rota.' },
  { q: 'What happens to an approval afterwards?', a: 'It is used up. A yes covers one action on one version, and it runs out after fifteen minutes.' },
  { q: 'Can we leave?', a: 'Yes. Every handover exports as plain text, and there is no agent installed inside your services to remove.' },
]
