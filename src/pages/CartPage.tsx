import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import type { CustomerDetails } from '../types'
import { useCart } from '../state/CartContext'
import { useProductSheet } from '../hooks/useProductSheet'
import { formatItemCount, formatPrice } from '../lib/pricing'
import { loadCustomer, placeOrder, saveCustomer } from '../lib/orders'
import { validateCustomer, type FieldErrors } from '../lib/validation'
import { whatsappUrl } from '../lib/whatsapp'
import { CartItemCard } from '../components/CartItemCard'
import { CheckoutForm } from '../components/CheckoutForm'
import { OrderTypeToggle } from '../components/OrderTypeToggle'
import { PageHeader } from '../components/PageHeader'

export function CartPage() {
  const navigate = useNavigate()
  const cart = useCart()
  const { editLine } = useProductSheet()
  const [customer, setCustomer] = useState<CustomerDetails>(loadCustomer)
  const [errors, setErrors] = useState<FieldErrors>({})
  const { totals, lines, orderType } = cart

  const handleChange = (patch: Partial<CustomerDetails>) => {
    setCustomer((c) => ({ ...c, ...patch }))
    setErrors((e) => {
      const next = { ...e }
      for (const key of Object.keys(patch)) delete next[key as keyof FieldErrors]
      return next
    })
  }

  const handleClear = () => {
    if (window.confirm('متأكد بدك تفضي السلة؟')) cart.clear()
  }

  const handleSubmit = () => {
    const found = validateCustomer(customer, orderType)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      document
        .querySelector('.field.has-error, .time-field.has-error')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    const order = placeOrder(lines, orderType, customer)
    saveCustomer(customer)
    cart.clear()
    // Opened inside the click so browsers allow it; the success page keeps a button in case it was blocked.
    // ("noopener" would make window.open return null even on success, so the opener link is cut by hand.)
    const whatsappTab = window.open(whatsappUrl(order), '_blank')
    if (whatsappTab) whatsappTab.opener = null
    const whatsappOpened = whatsappTab !== null
    navigate(`/order/${order.id}`, { replace: true, state: { whatsappOpened } })
  }

  if (lines.length === 0) {
    return (
      <main className="page">
        <PageHeader title="سلتي" />
        <div className="empty-state">
          <ShoppingBag size={44} aria-hidden />
          <h2>سلتك فاضية</h2>
          <p>اختار من المنيو وخصص طلبك بالإضافات اللي بتحبها.</p>
          <Link to="/menu" className="btn btn--yellow">
            تصفح المنيو
          </Link>
        </div>
      </main>
    )
  }

  const subtitle = `${formatItemCount(totals.itemCount)} · ${orderType === 'delivery' ? 'توصيل للبيت' : 'استلام من المحل'}`

  return (
    <main className="page page--with-cta">
      <PageHeader
        title="سلتي"
        subtitle={subtitle}
        action={
          <button type="button" className="link-btn link-btn--danger" onClick={handleClear}>
            مسح الكل
          </button>
        }
      />

      <div className="cart-layout">
        <div className="cart-layout__main">
          <OrderTypeToggle value={orderType} onChange={cart.setOrderType} tone="light" />

          <section className="stack" aria-label="الأصناف">
            {lines.map((line) => (
              <CartItemCard
                key={line.lineId}
                line={line}
                onQuantity={(q) => cart.setQuantity(line.lineId, q)}
                onEdit={() => editLine(line.lineId)}
              />
            ))}
            <Link to="/menu" className="add-more">
              + أضف أصناف ثانية
            </Link>
          </section>
        </div>

        <aside className="cart-layout__side">
          <CheckoutForm value={customer} orderType={orderType} errors={errors} onChange={handleChange} />

          <section className="card summary" aria-label="ملخص الحساب">
            <div className="summary__row">
              <span>المجموع</span>
              <span>{formatPrice(totals.subtotal)}</span>
            </div>
            {orderType === 'delivery' && (
              <div className="summary__row">
                <span>التوصيل</span>
                <span>{formatPrice(totals.deliveryFee)}</span>
              </div>
            )}
            <div className="summary__row summary__row--total">
              <span>الإجمالي</span>
              <span>{formatPrice(totals.total)}</span>
            </div>
          </section>

          <div className="sticky-cta">
            <button type="button" className="btn btn--dark btn--split" onClick={handleSubmit}>
              <span>أكّد الطلب</span>
              <span className="btn__price">{formatPrice(totals.total)}</span>
            </button>
          </div>
        </aside>
      </div>
    </main>
  )
}
