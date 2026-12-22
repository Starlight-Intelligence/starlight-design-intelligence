import Image from 'next/image'
import { JsonLd } from '@/app/ui/json-ld'
import { factions, game, heroes, phases, questions, roadmap, specs } from '@/content/game'
import { Signup } from '@/kit/form/signup'
import { LaunchActions, LaunchProvider, PhasePreview } from '@/kit/game/phase'
import { FactionQuiz } from '@/kit/game/quiz'
import { Roster } from '@/kit/game/roster'
import { InPhase, LaunchRoad } from '@/kit/game/road'
import { SystemRequirements } from '@/kit/game/specs'

export default function GameHome() {
  return (
    <LaunchProvider phases={phases} current={game.phase}>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'VideoGame', name: game.name, description: game.about, gamePlatform: 'PC', author: { '@type': 'Organization', name: game.studio }, numberOfPlayers: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 4 } }} />
      <section className="wood">
        <div className="wood-art"><Image src="/art/company.webp" alt="Four travellers and a crystal-maned lynx stand together in a dark stone hall" fill priority sizes="(max-width: 760px) 260vw, 100vw" /></div>
        <h1>{game.name}</h1>
        <div className="wrap wood-foot">
          <p className="lede">{game.line} Survive the night with up to three friends, and see what grows back.</p>
          <div id="wishlist"><LaunchActions /></div>
        </div>
      </section>
      <section className="section"><div className="wrap split" data-align="center"><div className="stack"><h2>Dark grows. That is the whole trouble.</h2><p className="lede">{game.about}</p><p>By day you gather oil, open paths and argue about the map. By night you choose what to keep. A lit path is still there in the morning. Everything else has grown back in a new shape.</p><div className="wide"><PhasePreview /></div></div><Image className="grove" src="/art/grove.webp" alt="A huge tree over a waterfall, with violet crystals at its roots and a small dragon in the air" width={356} height={771} sizes="(max-width: 900px) 100vw, 352px" /></div></section>
      <section className="section band" id="company"><div className="wrap"><Roster title="Choose who holds the lantern" heroes={heroes} /></div></section>
      <section className="section" id="quiz"><div className="wrap"><FactionQuiz title="Which lantern are you?" questions={questions} factions={factions} /></div></section>
      <section className="section band"><div className="wrap split" data-align="center">
        <Image src="/art/cast-lynx.webp" alt="A grey lynx with a mane of crystal feathers" width={544} height={707} sizes="(max-width: 900px) 100vw, 45vw" style={{ width: '100%', height: 'auto' }} />
        <div className="stack"><h2>Glint comes too</h2><p className="lede">She cannot carry a lantern. She is one.</p><p>Glint walks beside whoever has the least light. You cannot order her about. You can be interesting, and she will come and see.</p></div>
      </div></section>
      <section className="section"><div className="wrap"><div className="head"><h2>The road to launch</h2></div><LaunchRoad stops={roadmap} /></div></section>
      <section className="section band"><div className="wrap"><SystemRequirements specs={specs} targets={{ minimum: '1080p at 30 frames', recommended: '1440p at 60 frames' }} /></div></section>
      <section className="section" id="playtest"><InPhase phases={['announced']}><div className="wrap split">
        <div className="stack"><h2>Help us break the doors</h2><p>Playtest two opens in spring. We invite people in small groups, so there is always someone from the studio in the wood with you.</p></div>
        <Signup title="Join the next playtest" promise="If there is a place, you get one email with a key. If not, you get one that says so." action="Put me on the list" done="You are on the list" consent="Email me about playtests of Wyrmroot." extras={[{ name: 'party', label: 'How do you play?', type: 'select', options: ['Alone', 'With one other person', 'With three friends', 'With my children'], required: true }]} />
      </div></InPhase><InPhase phases={['demo', 'launch']}><div className="wrap split">
        <div className="stack"><h2>News from the wood</h2><p>One letter when something changes that you can play. Patch notes stay in the devlog.</p></div>
        <Signup title="Get the letter" promise="You will hear from us a few times a year." action="Send me the letter" done="You are on the list" consent="Email me news about Wyrmroot." />
      </div></InPhase></section>
    </LaunchProvider>
  )
}
