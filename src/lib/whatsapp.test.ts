import { describe, expect, it } from 'vitest'
import type { Order } from '../types'
import { buildOrderMessage, whatsappUrl } from './whatsapp'

const order: Order = {
  id: 'o1',
  number: 1024,
  createdAt: '2026-12-07T18:00:00.000Z',
  orderType: 'delivery',
  customer: {
    name: 'محمد',
    phone: '0591234567',
    address: 'الحي، الشارع 5',
    timing: 'asap',
    scheduledTime: '',
    payment: 'cash',
  },
  lines: [
    {
      name: 'شاورما عجل',
      quantity: 2,
      unitPrice: 23,
      options: ['بيتا'],
      addons: ['موتزريلا', 'ثومية'],
      removals: ['بصل'],
      note: 'الخبز مقرمش',
    },
    { name: 'باشكا تركي', quantity: 1, unitPrice: 25, options: ['دجاج'], addons: [], removals: [], note: '' },
  ],
  subtotal: 71,
  deliveryFee: 10,
  total: 81,
}

describe('buildOrderMessage', () => {
  const msg = buildOrderMessage(order)

  it('includes the order number, customer and address', () => {
    expect(msg).toContain('#1024')
    expect(msg).toContain('الاسم: محمد')
    expect(msg).toContain('الجوال: 0591234567')
    expect(msg).toContain('العنوان: الحي، الشارع 5')
  })

  it('lists each item with its add-ons, removals and note', () => {
    expect(msg).toContain('2× شاورما عجل (بيتا) — 46 ₪')
    expect(msg).toContain('+ موتزريلا، ثومية')
    expect(msg).toContain('بدون: بصل')
    expect(msg).toContain('ملاحظة: الخبز مقرمش')
    expect(msg).toContain('1× باشكا تركي (دجاج) — 25 ₪')
  })

  it('shows the totals', () => {
    expect(msg).toContain('التوصيل: 10 ₪')
    expect(msg).toContain('الإجمالي: 81 ₪')
  })

  it('leaves out the address and delivery fee for pickup', () => {
    const pickup = buildOrderMessage({ ...order, orderType: 'pickup', deliveryFee: 0, total: 71 })
    expect(pickup).toContain('استلام من المحل')
    expect(pickup).not.toContain('العنوان')
    expect(pickup).not.toContain('التوصيل:')
  })

  it('shows a scheduled time', () => {
    const later = buildOrderMessage({
      ...order,
      customer: { ...order.customer, timing: 'scheduled', scheduledTime: '20:30' },
    })
    expect(later).toContain('الوقت: 20:30')
  })
})

describe('whatsappUrl', () => {
  it('builds a wa.me link with the encoded message', () => {
    const url = whatsappUrl(order, '970599000000')
    expect(url.startsWith('https://wa.me/970599000000?text=')).toBe(true)
    expect(decodeURIComponent(url.split('text=')[1])).toBe(buildOrderMessage(order))
  })
})
