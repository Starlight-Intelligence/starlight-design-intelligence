import { Loop } from '../../../kit/site/Loop'
import { Picture } from '../../../kit/site/Picture'

export default function Demo() {
  return (
    <Loop src="/orbital/film/sun">
      <Picture src="/orbital/art/lens" wide={[2000, 1334]} alt="Sun falls through a clear glass ring and draws a bright curve on warm paper." />
    </Loop>
  )
}
