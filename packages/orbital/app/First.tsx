import { COUNTS, FIRST } from '../content/orbital'
import { RULE, signOff } from '../content/signoff'
import { fingerprint } from '../kit/ax/contracts'
import { Split } from '../kit/launch/Split'
import { ButtonLink } from '../kit/ui/Button'
import { Seal } from './Seal'

/** The first screen: what this is, and the one thing it does that a dialog does not, ready to be tried. */
export async function First() {
  const print = (await fingerprint(signOff(RULE)))!
  return (
    <section id="yes" className="orb-first" data-reach="approval">
      {/* The far half of the ring lies behind the sheet: work nobody has to watch. What needs a person stands in front. */}
      <picture className="orb-first-ring">
        <source media="(width < 84rem), (height < 54rem)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" />
        <source type="image/avif" srcSet="/orbital/film/orbit-first.avif" />
        <img src="/orbital/film/orbit-first.webp" width={1600} height={1000} alt="" />
      </picture>
      <h1 className="orb-display"><Split id="first-line" on={!!COUNTS} a={FIRST.title} b={FIRST.before} /></h1>
      <div className="orb-first-try" data-try="approval">
        <h2 className="orb-first-how">Say yes. Then change one word.</h2>
        <Seal first={print} />
      </div>
      <div className="orb-first-more">
        <p className="orb-lead">{FIRST.text}</p>
        <ButtonLink href="#working" tone="line" data-try="first-work">Watch it work</ButtonLink>
      </div>
    </section>
  )
}
