import Link from 'next/link'
import { PAGES } from '@/app/pages'

export default function Page() {
  return (
    <div className="home">
      <h1>Pages your customers’ agents can use</h1>
      <p>Open a page and let the agent do it. It stops before anything is final, and your yes covers only what you saw.</p>
      <ul>{PAGES.map(({ href, title, about }) => <li key={href}><Link href={href}><b>{title}</b><span>{about}</span></Link></li>)}</ul>
    </div>
  )
}
