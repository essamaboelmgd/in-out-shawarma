import { Link } from 'react-router-dom'
import { ChevronLeft, ReceiptText } from 'lucide-react'
import { loadOrders } from '../lib/orders'
import { formatItemCount, formatPrice } from '../lib/pricing'
import { PageHeader } from '../components/PageHeader'

const dateFormat = new Intl.DateTimeFormat('ar', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })

export function OrdersPage() {
  const orders = loadOrders()
  return (
    <main className="page page--narrow">
      <PageHeader title="طلباتي" subtitle="الطلبات المحفوظة على هالجهاز" />
      {orders.length === 0 ? (
        <div className="empty-state">
          <ReceiptText size={44} aria-hidden />
          <h2>لسا ما طلبت شي</h2>
          <p>أول طلب إلك رح يظهر هون.</p>
          <Link to="/menu" className="btn btn--yellow">
            اطلب هلأ
          </Link>
        </div>
      ) : (
        <ul className="stack">
          {orders.map((o) => (
            <li key={o.id}>
              <Link to={`/order/${o.id}`} className="card order-row">
                <span className="order-row__info">
                  <strong>طلب #{o.number}</strong>
                  <span>
                    {dateFormat.format(new Date(o.createdAt))} ·{' '}
                    {formatItemCount(o.lines.reduce((n, l) => n + l.quantity, 0))}
                  </span>
                </span>
                <span className="order-row__total">{formatPrice(o.total)}</span>
                <ChevronLeft size={18} aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
