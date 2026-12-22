import { Footer } from '../../../kit/site/Footer'

/** The masthead is at the top of this page. Scroll, and it turns to glass once the page passes behind it. */
export default function Demo() {
  return (
    <Footer name="Caldane" groups={[
      { title: 'Product', places: [{ href: '/company/product/', label: 'How it works' }, { href: '/company/pricing/', label: 'Pricing' }] },
      { title: 'Company', places: [{ href: '/company/about/', label: 'About' }, { href: '/company/contact/', label: 'Contact' }] },
    ]}>
      <p>This is the footer. The masthead takes the same places and one action.</p>
    </Footer>
  )
}
