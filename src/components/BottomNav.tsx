import { NavLink } from 'react-router-dom'
import { Home, ReceiptText, ShoppingBag, UtensilsCrossed, type LucideIcon } from 'lucide-react'
import { useCart } from '../state/CartContext'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

const ITEMS: NavItem[] = [
  { to: '/', label: 'الرئيسية', icon: Home, end: true },
  { to: '/menu', label: 'المنيو', icon: UtensilsCrossed },
  { to: '/cart', label: 'السلة', icon: ShoppingBag },
  { to: '/orders', label: 'طلباتي', icon: ReceiptText },
]

export function BottomNav() {
  const { totals } = useCart()
  return (
    <nav className="bottom-nav" aria-label="التنقل الرئيسي">
      {ITEMS.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => `bottom-nav__item${isActive ? ' is-active' : ''}`}
        >
          <span className="bottom-nav__icon">
            <Icon size={21} aria-hidden />
            {to === '/cart' && totals.itemCount > 0 && (
              <span className="bottom-nav__badge" aria-label={`${totals.itemCount} في السلة`}>
                {totals.itemCount}
              </span>
            )}
          </span>
          <span className="bottom-nav__label">{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
