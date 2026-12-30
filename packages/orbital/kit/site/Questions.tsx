'use client'

import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from '@ui-sdk/react/collapsible'

export function Questions({ items }: { items: { q: string; a: string }[] }) {
  return (
    <ul className="orb-questions">
      {items.map((i) => (
        <li key={i.q}>
          <Collapsible>
            <h3><CollapsibleTrigger className="orb-questions-q orb-title">{i.q}</CollapsibleTrigger></h3>
            <CollapsiblePanel className="orb-questions-a"><p className="orb-text">{i.a}</p></CollapsiblePanel>
          </Collapsible>
        </li>
      ))}
    </ul>
  )
}
