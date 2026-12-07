import { describe, expect, it } from 'vitest'
import { getProduct } from '../data/menu'
import type { CartLine, Product, Selection } from '../types'
import { cartTotals, defaultSelection, describeSelection, sameSelection, snapshotLine, unitPrice } from './pricing'
import { RESTAURANT } from '../config'

function product(id: string): Product {
  const p = getProduct(id)
  if (!p) throw new Error(`missing product ${id}`)
  return p
}

const beef = product('shawarma-beef')

function sel(patch: Partial<Selection> = {}): Selection {
  return { ...defaultSelection(beef), ...patch }
}

describe('unitPrice', () => {
  it('uses the menu prices for each bread type', () => {
    expect(unitPrice(beef, sel({ options: { bread: 'pita' } }))).toBe(19)
    expect(unitPrice(beef, sel({ options: { bread: 'laffa' } }))).toBe(23)
    expect(unitPrice(beef, sel({ options: { bread: 'baguette' } }))).toBe(27)
  })

  it('adds the price of every chosen add-on', () => {
    expect(unitPrice(beef, sel({ addonIds: ['mozzarella', 'garlic'] }))).toBe(19 + 3 + 1)
  })

  it('ignores unknown option and add-on ids', () => {
    expect(unitPrice(beef, sel({ options: { bread: 'nope' }, addonIds: ['ghost'] }))).toBe(19)
  })

  it('matches the arabi piece prices from the menu', () => {
    const mix = product('arabi-mix')
    const price = (pieces: string) => unitPrice(mix, { ...defaultSelection(mix), options: { pieces } })
    expect([price('10'), price('15'), price('20'), price('80')]).toEqual([27, 33, 37, 120])
  })

  it('matches the IN OUT BOX prices from the menu', () => {
    const box = product('inout-box')
    const price = (meat: string) => unitPrice(box, { ...defaultSelection(box), options: { meat } })
    expect([price('chicken'), price('mix'), price('beef')]).toEqual([110, 115, 120])
  })
})

describe('cartTotals', () => {
  const lines: CartLine[] = [
    { lineId: 'a', productId: 'shawarma-beef', quantity: 2, selection: sel({ addonIds: ['mozzarella'] }) },
    { lineId: 'b', productId: 'bashka-turkish', quantity: 1, selection: defaultSelection(product('bashka-turkish')) },
  ]

  it('adds the delivery fee only for delivery orders', () => {
    expect(cartTotals(lines, true)).toEqual({
      itemCount: 3,
      subtotal: 44 + 25,
      deliveryFee: RESTAURANT.deliveryFee,
      total: 69 + RESTAURANT.deliveryFee,
    })
    expect(cartTotals(lines, false).total).toBe(69)
  })

  it('charges no delivery on an empty cart', () => {
    expect(cartTotals([], true)).toEqual({ itemCount: 0, subtotal: 0, deliveryFee: 0, total: 0 })
  })

  it('counts lines for products no longer on the menu as zero', () => {
    const ghost: CartLine = { lineId: 'x', productId: 'removed', quantity: 3, selection: sel() }
    expect(cartTotals([ghost], false).subtotal).toBe(0)
  })
})

describe('sameSelection', () => {
  it('treats add-ons in a different order as the same item', () => {
    expect(sameSelection(sel({ addonIds: ['a', 'b'] }), sel({ addonIds: ['b', 'a'] }))).toBe(true)
  })

  it('treats a different note, removal or bread as a different item', () => {
    expect(sameSelection(sel({ note: 'x' }), sel({ note: 'y' }))).toBe(false)
    expect(sameSelection(sel({ removals: ['بصل'] }), sel())).toBe(false)
    expect(sameSelection(sel({ options: { bread: 'laffa' } }), sel())).toBe(false)
  })
})

describe('describeSelection / snapshotLine', () => {
  it('turns ids into readable Arabic labels', () => {
    const s = sel({ options: { bread: 'laffa' }, addonIds: ['garlic'], removals: ['بصل'], note: '  مقرمش  ' })
    expect(describeSelection(beef, s)).toEqual({ options: ['لغة'], addons: ['ثومية'], removals: ['بصل'] })
    expect(snapshotLine({ lineId: 'l', productId: beef.id, quantity: 2, selection: s })).toEqual({
      name: 'شاورما عجل',
      quantity: 2,
      unitPrice: 24,
      options: ['لغة'],
      addons: ['ثومية'],
      removals: ['بصل'],
      note: 'مقرمش',
    })
  })

  it('returns null for a product that no longer exists', () => {
    expect(snapshotLine({ lineId: 'l', productId: 'gone', quantity: 1, selection: sel() })).toBeNull()
  })
})
