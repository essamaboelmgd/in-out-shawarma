import { describe, expect, it } from 'vitest'
import { cartReducer, initialCartState, isCartState, MAX_QUANTITY, type CartState } from './cartReducer'
import type { Selection } from '../types'

const base: Selection = { options: { bread: 'pita' }, addonIds: [], removals: [], note: '' }

function add(state: CartState, lineId: string, selection: Selection = base, quantity = 1, productId = 'shawarma-beef') {
  return cartReducer(state, { type: 'add', lineId, productId, selection, quantity })
}

describe('cartReducer', () => {
  it('adds a new line', () => {
    const s = add(initialCartState, 'a')
    expect(s.lines).toHaveLength(1)
    expect(s.lines[0]).toMatchObject({ lineId: 'a', quantity: 1 })
  })

  it('merges an identical item into the existing line', () => {
    const s = add(add(initialCartState, 'a', base, 1), 'b', base, 2)
    expect(s.lines).toHaveLength(1)
    expect(s.lines[0].quantity).toBe(3)
  })

  it('keeps a differently customised item on its own line', () => {
    const s = add(add(initialCartState, 'a'), 'b', { ...base, addonIds: ['garlic'] })
    expect(s.lines).toHaveLength(2)
  })

  it('does not mutate the previous state', () => {
    const before = add(initialCartState, 'a')
    const snapshot = JSON.stringify(before)
    cartReducer(before, { type: 'setQuantity', lineId: 'a', quantity: 5 })
    expect(JSON.stringify(before)).toBe(snapshot)
  })

  it('removes a line when its quantity reaches zero', () => {
    const s = cartReducer(add(initialCartState, 'a'), { type: 'setQuantity', lineId: 'a', quantity: 0 })
    expect(s.lines).toHaveLength(0)
  })

  it('caps quantities at the maximum', () => {
    const s = cartReducer(add(initialCartState, 'a'), { type: 'setQuantity', lineId: 'a', quantity: 999 })
    expect(s.lines[0].quantity).toBe(MAX_QUANTITY)
  })

  it('ignores adding zero items', () => {
    expect(add(initialCartState, 'a', base, 0)).toBe(initialCartState)
  })

  it('updates the selection of an edited line', () => {
    const edited = { ...base, note: 'بدون ملح' }
    const s = cartReducer(add(initialCartState, 'a'), { type: 'update', lineId: 'a', selection: edited, quantity: 2 })
    expect(s.lines[0]).toMatchObject({ quantity: 2, selection: edited })
  })

  it('removes, clears and switches order type', () => {
    const two = add(add(initialCartState, 'a'), 'b', base, 1, 'bashka-turkish')
    expect(cartReducer(two, { type: 'remove', lineId: 'a' }).lines.map((l) => l.lineId)).toEqual(['b'])
    expect(cartReducer(two, { type: 'clear' }).lines).toEqual([])
    expect(cartReducer(two, { type: 'setOrderType', orderType: 'pickup' }).orderType).toBe('pickup')
  })
})

describe('isCartState', () => {
  it('accepts a valid saved cart', () => {
    expect(isCartState(add(initialCartState, 'a'))).toBe(true)
  })

  it('rejects corrupted data', () => {
    expect(isCartState(null)).toBe(false)
    expect(isCartState({ lines: 'x', orderType: 'delivery' })).toBe(false)
    expect(isCartState({ lines: [{ lineId: 1 }], orderType: 'delivery' })).toBe(false)
    expect(isCartState({ lines: [], orderType: 'boat' })).toBe(false)
  })
})
