import { Clock, MapPin, MessageCircle, Phone } from 'lucide-react'
import { RESTAURANT } from '../config'
import logoLight from '../assets/images/logo-light.png'

type IconProps = { size?: number }

/* Brand icons (lucide has no brand logos). Simple single-colour marks that follow currentColor. */
function FacebookIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.9v3h2.6V21h3Z" />
    </svg>
  )
}

function InstagramIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

function TikTokIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M16.6 3h-3.3v12.2a2.8 2.8 0 1 1-2.8-2.8c.3 0 .6 0 .8.1V9.1a6.2 6.2 0 1 0 5.3 6.1V9.1a7.6 7.6 0 0 0 4.4 1.4V7.2A4.4 4.4 0 0 1 16.6 3Z" />
    </svg>
  )
}

const SOCIAL_LINKS = [
  { href: RESTAURANT.social.facebook, label: 'فيسبوك', icon: FacebookIcon },
  { href: RESTAURANT.social.instagram, label: 'إنستغرام', icon: InstagramIcon },
  { href: RESTAURANT.social.tiktok, label: 'تيك توك', icon: TikTokIcon },
]

/** Contact details, opening hours and social links, shown at the bottom of browsing pages. */
export function SiteFooter() {
  const year = new Date().getFullYear()
  const fullAddress = [RESTAURANT.address.text, RESTAURANT.address.city].filter(Boolean).join('، ')
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <img
            src={logoLight}
            alt={`${RESTAURANT.name} — ${RESTAURANT.nameAr}`}
            width={301}
            height={360}
            loading="lazy"
          />
          <p>
            {RESTAURANT.nameAr} · {RESTAURANT.slogan}
          </p>
        </div>

        <ul className="site-footer__contact">
          <li>
            <a href={`tel:${RESTAURANT.phone.international}`}>
              <Phone size={18} aria-hidden />
              <span>
                اتصل بنا: <bdi dir="ltr">{RESTAURANT.phone.display}</bdi>
              </span>
            </a>
          </li>
          <li>
            <a href={`https://wa.me/${RESTAURANT.whatsappNumber}`} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={18} aria-hidden />
              <span>راسلنا على واتساب</span>
            </a>
          </li>
          {RESTAURANT.address.text && (
            <li>
              {RESTAURANT.address.mapUrl ? (
                <a href={RESTAURANT.address.mapUrl} target="_blank" rel="noopener noreferrer">
                  <MapPin size={18} aria-hidden />
                  <span>{fullAddress}</span>
                </a>
              ) : (
                <>
                  <MapPin size={18} aria-hidden />
                  <span>{fullAddress}</span>
                </>
              )}
            </li>
          )}
          <li>
            <Clock size={18} aria-hidden />
            <span>
              يومياً من <bdi dir="ltr">{RESTAURANT.openTime}</bdi> لحد <bdi dir="ltr">{RESTAURANT.closeTime}</bdi>
            </span>
          </li>
        </ul>

        <div className="site-footer__social">
          <p>تابعنا</p>
          <ul>
            {SOCIAL_LINKS.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noopener noreferrer me" aria-label={label} title={label}>
                  <Icon />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="site-footer__legal">
        © {year} {RESTAURANT.name}
      </p>
    </footer>
  )
}
