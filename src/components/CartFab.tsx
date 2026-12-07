import { Link } from 'react-router-dom'
import { ChevronLeft, ShoppingBag } from 'lucide-react'
import { useCart } from '../state/CartContext'
import { formatItemCount, formatPrice } from '../lib/pricing'

/**
 * Floating "order now" button shown while the cart has items.
 * Keyed by the item count, so it re-mounts and replays its pop animation every time something is added.
 */
export function CartFab() {
  const { totals } = useCart()
  return (
    <Link key={totals.itemCount} to="/cart" className="cart-fab">
      <span className="cart-fab__icon" aria-hidden>
        <ShoppingBag size={22} />
        <span className="cart-fab__count">{totals.itemCount}</span>
      </span>
      <span className="cart-fab__text">
        <strong>اطلب الآن</strong>
        <small>
          {formatItemCount(totals.itemCount)} · {formatPrice(totals.subtotal)}
        </small>
      </span>
      <ChevronLeft size={20} aria-hidden className="cart-fab__arrow" />
    </Link>
  )
}
