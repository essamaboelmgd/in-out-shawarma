import { NavLink } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import { useCart } from '../state/CartContext'
import { formatPrice } from '../lib/pricing'
import { Logo } from './Logo'

const LINKS = [
  { to: '/', label: 'الرئيسية', end: true },
  { to: '/menu', label: 'المنيو', end: false },
  { to: '/orders', label: 'طلباتي', end: false },
]

/** Header navigation for tablets, laptops and bigger screens. Phones use BottomNav (CSS decides which shows). */
export function TopNav() {
  const { totals } = useCart()
  const hasItems = totals.itemCount > 0
  return (
    <header className="top-nav">
      <div className="top-nav__inner">
        <Logo />
        <nav className="top-nav__links" aria-label="التنقل الرئيسي">
          {LINKS.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `top-nav__link${isActive ? ' is-active' : ''}`}
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <NavLink to="/cart" className={({ isActive }) => `top-nav__cart${isActive ? ' is-active' : ''}`}>
          <ShoppingBag size={20} aria-hidden />
          <span>السلة</span>
          {hasItems && (
            <>
              <span className="top-nav__count">{totals.itemCount}</span>
              <span className="top-nav__total">{formatPrice(totals.subtotal)}</span>
            </>
          )}
        </NavLink>
      </div>
    </header>
  )
}
