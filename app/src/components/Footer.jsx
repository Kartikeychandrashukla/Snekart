import { Link } from 'react-router-dom'
import logo from '../assets/logo.jpeg'
import { whatsappLink, WHATSAPP_DISPLAY } from '../config/contact'
import GiftRibbon from './GiftRibbon'

const quickLinks = [
  { to: '/festivals',    label: 'Shop by Festival' },
  { to: '/occasions',    label: 'Shop by Occasion' },
  { to: '/corporate',    label: 'Corporate & Bulk Orders' },
  { to: '/about',        label: 'About Us' },
  { to: '/blog',         label: 'Blog' },
]

const supportLinks = [
  { to: '/cart',     label: 'My Cart' },
  { to: '/checkout', label: 'Checkout' },
]

export default function Footer() {
  return (
    <footer className="relative bg-forest text-white">
      {/* Gift ribbon across the top of the footer */}
      <GiftRibbon />
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-3 gap-10">

        {/* Brand */}
        <div className="md:col-span-1">
          <div className="flex items-center gap-2 mb-4">
            <img src={logo} alt="Snekart" width={192} height={192} className="h-14 w-14 object-cover rounded-full border-2 border-sage/40" />
          </div>
          <p className="text-sage text-sm leading-relaxed">
            Celebrate every moment.<br />Gift with meaning.
          </p>
          <p className="text-sage text-xs mt-4">
            Hampers. Curated. Delivered.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-white font-semibold text-sm mb-4 uppercase tracking-wider">Explore</h4>
          <ul className="space-y-2">
            {quickLinks.map(l => (
              <li key={l.to}>
                <Link to={l.to} className="text-sage text-sm hover:text-white transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Support */}
        <div>
          <h4 className="text-white font-semibold text-sm mb-4 uppercase tracking-wider">Support</h4>
          <ul className="space-y-2">
            {supportLinks.map(l => (
              <li key={l.to}>
                <Link to={l.to} className="text-sage text-sm hover:text-white transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href={whatsappLink('Hi Snekart! I would like to know more about your gift hampers.')}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sage text-sm hover:text-white transition-colors"
              >
                WhatsApp: {WHATSAPP_DISPLAY}
              </a>
            </li>
            <li>
              <a href="mailto:team@snekart.in" className="text-sage text-sm hover:text-white transition-colors">
                team@snekart.in
              </a>
            </li>
          </ul>
        </div>

      </div>

      {/* Bottom bar */}
      <div className="border-t border-sage/20 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col md:flex-row items-center justify-between gap-2">
          <p className="text-sage text-xs">© 2025 Snekart. All rights reserved.</p>
          <p className="text-sage text-xs">Made with care in Lucknow.</p>
        </div>
      </div>
    </footer>
  )
}
