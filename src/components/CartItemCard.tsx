import { Quote } from 'lucide-react'
import type { CartLine } from '../types'
import { getProduct } from '../data/menu'
import { describeSelection, formatPrice, lineTotal } from '../lib/pricing'
import { QtyStepper } from './QtyStepper'

type Props = {
  line: CartLine
  onQuantity: (quantity: number) => void
  onEdit: () => void
}

export function CartItemCard({ line, onQuantity, onEdit }: Props) {
  const product = getProduct(line.productId)
  if (!product) return null
  const labels = describeSelection(product, line.selection)
  const title = labels.options.length ? `${product.name} · ${labels.options.join(' · ')}` : product.name
  const note = line.selection.note.trim()

  return (
    <article className="card cart-item">
      <div className="cart-item__top">
        <img className="cart-item__photo" src={product.image} alt="" width={72} height={72} />
        <div className="cart-item__info">
          <h3>{title}</h3>
          {(labels.addons.length > 0 || labels.removals.length > 0) && (
            <ul className="tag-list" aria-label="التخصيص">
              {labels.addons.map((a) => (
                <li key={a} className="tag tag--add">
                  + {a}
                </li>
              ))}
              {labels.removals.map((r) => (
                <li key={r} className="tag tag--remove">
                  بدون {r}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {note && (
        <p className="cart-item__note">
          <Quote size={14} aria-hidden />
          <span>{note}</span>
        </p>
      )}
      <div className="cart-item__bottom">
        <span className="cart-item__price">{formatPrice(lineTotal(line))}</span>
        <button type="button" className="link-btn" onClick={onEdit}>
          تعديل
        </button>
        <QtyStepper value={line.quantity} onChange={onQuantity} min={0} size="sm" label={`كمية ${product.name}`} />
      </div>
    </article>
  )
}
