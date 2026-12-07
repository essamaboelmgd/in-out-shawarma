import { Plus } from 'lucide-react'
import type { Product } from '../types'
import { formatPrice } from '../lib/pricing'

type Props = {
  product: Product
  onOpen: (productId: string) => void
}

function priceLabel(product: Product): string {
  return `${product.priceFrom ? 'من ' : ''}${formatPrice(product.basePrice)}`
}

/** Grid card used on the home page. */
export function ProductCard({ product, onOpen }: Props) {
  return (
    <button type="button" className="product-card" onClick={() => onOpen(product.id)}>
      <span className="product-card__photo">
        <img src={product.image} alt="" loading="lazy" width={400} height={300} />
        {product.badge && <span className="badge badge--dark">{product.badge}</span>}
      </span>
      <span className="product-card__name">{product.name}</span>
      <span className="product-card__desc">{product.description}</span>
      <span className="product-card__row">
        <span className="product-card__price">{priceLabel(product)}</span>
        <span className="add-dot" aria-hidden>
          <Plus size={16} strokeWidth={2.75} />
        </span>
      </span>
    </button>
  )
}

/** Horizontal row used on the menu page. */
export function ProductRow({ product, onOpen }: Props) {
  return (
    <button type="button" className="product-row" onClick={() => onOpen(product.id)}>
      <img className="product-row__photo" src={product.image} alt="" loading="lazy" width={96} height={96} />
      <span className="product-row__body">
        <span className="product-row__name">
          {product.name}
          {product.badge && <span className="badge badge--soft">{product.badge}</span>}
        </span>
        <span className="product-row__desc">{product.description}</span>
        <span className="product-row__price">{priceLabel(product)}</span>
      </span>
      <span className="add-dot add-dot--lg" aria-hidden>
        <Plus size={18} strokeWidth={2.75} />
      </span>
    </button>
  )
}
