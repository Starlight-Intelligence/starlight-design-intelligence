import type { ReactNode } from 'react'

type Props = {
  /** A short name in small letters. It names the test in the counts, and ?split-<id>=b shows the other version. */
  id: string
  a: ReactNode
  b: ReactNode
  /** Off means everybody sees `a`. Turn it on only when a Funnel counts, or the test teaches you nothing. */
  on?: boolean
  /** For a site with a content security policy. */
  nonce?: string
}

/**
 * Two versions of one thing, half of the visitors each. The choice is made while the page is being
 * read, so nothing jumps, and it is kept nowhere: somebody who comes back may see the other one.
 * Without script everybody sees `a`.
 */
export function Split({ id, a, b, on = false, nonce }: Props) {
  if (!/^[a-z0-9-]{1,40}$/.test(id)) throw new Error('Split: use small letters, digits and hyphens for the id')
  const choose = `(function(s){var q=new URLSearchParams(location.search).get('split-${id}'),p=q==='a'||q==='b',v=p?q:${on}&&Math.random()<.5?'b':'a';s.parentNode.dataset.show=v;if(${on}&&!p)(window.orbitalArms=window.orbitalArms||{})['${id}']=v})(document.currentScript)`
  return (
    <span className="orb-split" data-split={id} suppressHydrationWarning>
      <span data-arm="a">{a}</span>
      <span data-arm="b">{b}</span>
      <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: choose }} />
    </span>
  )
}
