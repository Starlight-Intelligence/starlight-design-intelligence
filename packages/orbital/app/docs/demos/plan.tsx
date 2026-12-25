'use client'

import { CREW, PLAN } from '../../../content/release'
import { Plan } from '../../../kit/ax/Plan'

export default function Demo() {
  return <Plan goal="Get this kit ready to show" steps={PLAN} parties={CREW} currency="EUR" limit={2} onStart={({ steps, print }) => console.info('Send both to your server', steps, print)} />
}
