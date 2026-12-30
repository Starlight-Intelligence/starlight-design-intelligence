import { Write } from '../../../kit/site/Write'

export default function Demo() {
  return (
    <Write
      fields={[
        { name: 'email', label: 'Your email', type: 'email', autoComplete: 'email' },
        { name: 'question', label: 'What do you want to know?', long: true, hint: 'One question is enough.' },
      ]}
      action="Send the question"
      confirm="Send this question"
    />
  )
}
