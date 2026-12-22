import Link from 'next/link'

const DOORS = [
  ['/buy', 'Buy a lamp', 'The agent fills in the order. You approve the price.'],
  ['/book', 'Book a table', 'The agent finds a day and a time. You approve the booking.'],
  ['/account', 'Change a plan', 'The agent sets the plan and seats. You approve the monthly cost.'],
] as const

export default function Page() {
  return (
    <div className="home">
      <h1>Pages your customers’ agents can use</h1>
      <p>Pick a journey, then let the agent do it. It stops before anything is final, and your yes covers only what you saw.</p>
      <ul>{DOORS.map(([href, name, about]) => <li key={href}><Link href={href}><b>{name}</b><span>{about}</span></Link></li>)}</ul>
    </div>
  )
}
