import { Questions } from '../../../kit/site/Questions'

export default function Demo() {
  return (
    <Questions items={[
      { q: 'What if it costs more than expected?', a: 'It cannot pass the limit you set. The work stops there, keeps what it has, and asks.' },
      { q: 'What happens when we leave?', a: 'You take your notes, letters and receipts with you in plain files.' },
    ]} />
  )
}
