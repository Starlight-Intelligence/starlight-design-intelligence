import { Footer } from '../../../kit/site/Footer'
import { Masthead } from '../../../kit/site/Masthead'
import { Picture } from '../../../kit/site/Picture'

const PRODUCT = [{ href: '/company/product/', label: 'How it works' }, { href: '/company/pricing/', label: 'Pricing' }]
const COMPANY = [{ href: '/company/about/', label: 'About' }, { href: '/company/contact/', label: 'Contact' }]

export default function Demo() {
  return (
    <>
      <Masthead name="Caldane" home="/company/" places={[...PRODUCT, ...COMPANY]} action={{ href: '/company/contact/', label: 'Ask one question' }} current="/company/product/" />
      <section className="orb-stage" data-night="">
        <Picture src="/orbital/art/ribbon" alt="" first className="orb-stage-art" />
        <div className="orb-stage-words">
          <h1 className="orb-display">Scroll in this window</h1>
          <p className="orb-lead">The bar is clear at the top of a page. It turns to glass once the page passes behind it.</p>
        </div>
      </section>
      <Footer name="Caldane" groups={[{ title: 'Product', places: PRODUCT }, { title: 'Company', places: COMPANY }]}>
        <p>The footer takes the same places, sorted into groups.</p>
      </Footer>
    </>
  )
}
