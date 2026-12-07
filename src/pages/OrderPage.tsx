import { Link, useLocation, useParams } from 'react-router-dom'
import { Check, Clock, MessageCircle } from 'lucide-react'
import { findOrder } from '../lib/orders'
import { formatPrice } from '../lib/pricing'
import { whatsappUrl } from '../lib/whatsapp'
import { PageHeader } from '../components/PageHeader'

const PAYMENT_LABEL = { cash: 'كاش عند الاستلام', card: 'بطاقة عند الاستلام' } as const

export function OrderPage() {
  const { id = '' } = useParams()
  const order = findOrder(id)
  const { state } = useLocation()
  const whatsappOpened = (state as { whatsappOpened?: boolean } | null)?.whatsappOpened === true

  if (!order) {
    return (
      <main className="page">
        <PageHeader title="الطلب" />
        <div className="empty-state">
          <h2>ما لقينا هالطلب</h2>
          <p>يمكن انحذف من هالجهاز.</p>
          <Link to="/" className="btn btn--yellow">
            الرئيسية
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="page page--narrow page--with-cta page--center">
      <div className="success-badge" aria-hidden>
        <span>
          <Check size={44} strokeWidth={2.5} />
        </span>
      </div>
      <h1 className="success-title">طلبك جاهز!</h1>
      <p className="success-text">
        {whatsappOpened
          ? 'فتحنا لك واتساب والطلب مكتوب جاهز، بس اضغط إرسال. إذا ما انفتح واتساب، اضغط على الزر تحت.'
          : 'اضغط على زر واتساب ليوصل طلبك للمطعم مباشرة، ورح نتواصل معك للتأكيد.'}
      </p>
      <div className="pill-row">
        <span className="pill pill--dark">طلب رقم #{order.number}</span>
        {order.orderType === 'delivery' && (
          <span className="pill">
            <Clock size={13} aria-hidden /> 30–45 دقيقة
          </span>
        )}
      </div>

      <section className="card receipt" aria-labelledby="receipt-title">
        <h2 id="receipt-title">تفاصيل الطلب</h2>
        <ul className="receipt__lines">
          {order.lines.map((line, i) => (
            <li key={i}>
              <div className="receipt__line-main">
                <span>
                  {line.quantity}× {line.name}
                  {line.options.length > 0 && ` · ${line.options.join(' · ')}`}
                </span>
                <span>{formatPrice(line.unitPrice * line.quantity)}</span>
              </div>
              {line.addons.length > 0 && <p>+ {line.addons.join('، ')}</p>}
              {line.removals.length > 0 && <p>بدون: {line.removals.join('، ')}</p>}
              {line.note && <p>ملاحظة: {line.note}</p>}
            </li>
          ))}
        </ul>
        <hr />
        <dl className="receipt__meta">
          <div>
            <dt>الاسم</dt>
            <dd>{order.customer.name}</dd>
          </div>
          <div>
            <dt>{order.orderType === 'delivery' ? 'توصيل إلى' : 'نوع الطلب'}</dt>
            <dd>{order.orderType === 'delivery' ? order.customer.address : 'استلام من المحل'}</dd>
          </div>
          <div>
            <dt>الدفع</dt>
            <dd>{PAYMENT_LABEL[order.customer.payment]}</dd>
          </div>
        </dl>
        <hr />
        <div className="summary__row">
          <span>المجموع</span>
          <span>{formatPrice(order.subtotal)}</span>
        </div>
        {order.deliveryFee > 0 && (
          <div className="summary__row">
            <span>التوصيل</span>
            <span>{formatPrice(order.deliveryFee)}</span>
          </div>
        )}
        <div className="summary__row summary__row--total">
          <span>الإجمالي</span>
          <span>{formatPrice(order.total)}</span>
        </div>
      </section>

      <div className="sticky-cta sticky-cta--stack">
        <a className="btn btn--whatsapp" href={whatsappUrl(order)} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={20} aria-hidden />
          أرسل الطلب عبر واتساب
        </a>
        <Link to="/menu" className="link-btn">
          رجوع للمنيو
        </Link>
      </div>
    </main>
  )
}
