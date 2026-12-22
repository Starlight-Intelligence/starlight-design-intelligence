import { FINDINGS, PAGE } from '../../../content/caldane'
import { Passage } from '../../../kit/site/Passage'

export default function Demo() {
  return <Passage findings={FINDINGS} page={PAGE} />
}
