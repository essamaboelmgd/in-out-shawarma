import { describe, expect, it } from 'vitest'
import { isOpenAt } from './hours'
import { validateCustomer } from './validation'
import { buildOrder } from './orders'
import type { CustomerDetails } from '../types'

const at = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return new Date(2026, 11, 7, h, m)
}

describe('isOpenAt', () => {
  it('handles a closing time after midnight', () => {
    expect(isOpenAt(at('12:00'), '11:00', '02:00')).toBe(true)
    expect(isOpenAt(at('01:30'), '11:00', '02:00')).toBe(true)
    expect(isOpenAt(at('02:00'), '11:00', '02:00')).toBe(false)
    expect(isOpenAt(at('09:00'), '11:00', '02:00')).toBe(false)
  })

  it('handles a same-day schedule', () => {
    expect(isOpenAt(at('10:00'), '09:00', '17:00')).toBe(true)
    expect(isOpenAt(at('18:00'), '09:00', '17:00')).toBe(false)
  })
})

const valid: CustomerDetails = {
  name: 'محمد',
  phone: '059 123 4567',
  address: 'الحي، الشارع 5',
  timing: 'asap',
  scheduledTime: '',
  payment: 'cash',
}

describe('validateCustomer', () => {
  it('accepts complete details', () => {
    expect(validateCustomer(valid, 'delivery')).toEqual({})
  })

  it('accepts numbers with a country code', () => {
    expect(validateCustomer({ ...valid, phone: '+970591234567' }, 'delivery')).toEqual({})
    expect(validateCustomer({ ...valid, phone: '972-52-123-4567' }, 'delivery')).toEqual({})
  })

  it('flags missing name, bad phone and short address', () => {
    const errors = validateCustomer({ ...valid, name: ' ', phone: '123', address: 'x' }, 'delivery')
    expect(Object.keys(errors).sort()).toEqual(['address', 'name', 'phone'])
  })

  it('does not need an address for pickup', () => {
    expect(validateCustomer({ ...valid, address: '' }, 'pickup')).toEqual({})
  })

  it('needs a time when the order is scheduled', () => {
    expect(validateCustomer({ ...valid, timing: 'scheduled' }, 'delivery')).toHaveProperty('scheduledTime')
  })
})

describe('buildOrder', () => {
  it('freezes the cart into an order with totals', () => {
    const order = buildOrder(
      [
        {
          lineId: 'a',
          productId: 'shawarma-chicken',
          quantity: 2,
          selection: { options: { bread: 'pita' }, addonIds: ['drink'], removals: [], note: '' },
        },
      ],
      'pickup',
      { ...valid, name: '  محمد  ', address: 'should be dropped' },
      1001,
      new Date('2026-12-07T18:00:00Z'),
    )
    expect(order).toMatchObject({
      number: 1001,
      subtotal: 42,
      deliveryFee: 0,
      total: 42,
      createdAt: '2026-12-07T18:00:00.000Z',
    })
    expect(order.customer.name).toBe('محمد')
    expect(order.customer.address).toBe('')
    expect(order.lines[0]).toMatchObject({ name: 'شاورما دجاج', unitPrice: 21, addons: ['مشروب'] })
  })
})
