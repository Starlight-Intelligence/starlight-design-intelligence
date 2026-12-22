import { DAY } from '../../../content/private'
import { Film } from '../../../kit/site/Film'

/** Made for Porcelain, because this film was lit for it. */
export default function Demo() {
  return (
    <div data-expression="porcelain">
      <Film
        src="/orbital/film/day"
        alt="A white porcelain disc on a stone ledge, with a dark ring around it and one green pearl."
        moments={DAY}
        dark
        end={<h2 className="orb-display" data-night="">Then the lamp goes on</h2>}
      >
        <h1 className="orb-display">One day of light</h1>
        <p className="orb-lead">Scroll in this window, as slowly as you like.</p>
      </Film>
    </div>
  )
}
