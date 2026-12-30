import { Button, ButtonLink } from '../../../kit/ui/Button'

export default function Demo() {
  return (
    <div className="orb-row">
      <Button>Send it</Button>
      <Button tone="line">Not now</Button>
      <Button tone="quiet">Read it again</Button>
      <Button tone="danger">Delete the workspace</Button>
      <Button disabled>Sending</Button>
      <Button tone="line" size="small">Pause</Button>
      <ButtonLink href="#code" tone="line" size="small">A link, dressed as a button</ButtonLink>
    </div>
  )
}
