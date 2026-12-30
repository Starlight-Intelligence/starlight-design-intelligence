import { STAGES } from '../../../content/caldane'
import { Stages } from '../../../kit/site/Stages'

export default function Demo() {
  return <Stages stages={STAGES.slice(0, 3)} />
}
