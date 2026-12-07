import type { Order } from '../types'
import { RESTAURANT } from '../config'
import { formatPrice } from './pricing'

const PAYMENT_LABEL = { cash: 'كاش عند الاستلام', card: 'بطاقة عند الاستلام' } as const

/** Plain-text order message the restaurant receives on WhatsApp. */
export function buildOrderMessage(order: Order): string {
  const { customer } = order
  const lines: string[] = [
    `🧾 طلب جديد #${order.number} — ${RESTAURANT.name}`,
    '',
    `👤 الاسم: ${customer.name}`,
    `📞 الجوال: ${customer.phone}`,
    `🚚 نوع الطلب: ${order.orderType === 'delivery' ? 'توصيل' : 'استلام من المحل'}`,
  ]
  if (order.orderType === 'delivery') lines.push(`📍 العنوان: ${customer.address}`)
  lines.push(`⏰ الوقت: ${customer.timing === 'asap' ? 'بأسرع وقت' : customer.scheduledTime}`)
  lines.push(`💵 الدفع: ${PAYMENT_LABEL[customer.payment]}`)
  lines.push('', '— الطلب —')

  for (const line of order.lines) {
    const options = line.options.length ? ` (${line.options.join('، ')})` : ''
    lines.push(`${line.quantity}× ${line.name}${options} — ${formatPrice(line.unitPrice * line.quantity)}`)
    if (line.addons.length) lines.push(`   + ${line.addons.join('، ')}`)
    if (line.removals.length) lines.push(`   بدون: ${line.removals.join('، ')}`)
    if (line.note) lines.push(`   ملاحظة: ${line.note}`)
  }

  lines.push('', `المجموع: ${formatPrice(order.subtotal)}`)
  if (order.deliveryFee > 0) lines.push(`التوصيل: ${formatPrice(order.deliveryFee)}`)
  lines.push(`الإجمالي: ${formatPrice(order.total)}`)
  return lines.join('\n')
}

export function whatsappUrl(order: Order, number: string = RESTAURANT.whatsappNumber): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(buildOrderMessage(order))}`
}
