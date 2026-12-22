import Link from 'next/link'
import { KitShell } from './ui/kit-shell'

export default function NotFound() {
  return <KitShell><div className="wrap section stack"><h1>There is no gate here</h1><p className="lede">The address may be old, or mistyped.</p><Link className="wg-button" href="/">Back to the three gates</Link></div></KitShell>
}
