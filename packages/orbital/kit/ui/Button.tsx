import { Button as Base } from '@ui-sdk/react/button'
import type { ComponentProps, ReactNode } from 'react'

export type Tone = 'action' | 'line' | 'quiet' | 'danger'
export type ButtonProps = ComponentProps<typeof Base> & { tone?: Tone; size?: 'full' | 'small' }

export function Button({ tone = 'action', size = 'full', className, ...props }: ButtonProps) {
  return <Base className={['orb-button', className].filter(Boolean).join(' ')} data-tone={tone} data-size={size} {...props} />
}

type LinkProps = { href: string; tone?: Tone; size?: 'full' | 'small'; children: ReactNode; className?: string } & Omit<ComponentProps<'a'>, 'href' | 'children'>

/** A link that looks like a button. It stays a link, so it opens in a new tab and reads as one. */
export function ButtonLink({ tone = 'action', size = 'full', className, ...props }: LinkProps) {
  return <a className={['orb-button', className].filter(Boolean).join(' ')} data-tone={tone} data-size={size} {...props} />
}
