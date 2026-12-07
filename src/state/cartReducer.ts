import type { CartLine, OrderType, Selection } from '../types'
import { sameSelection } from '../lib/pricing'

export interface CartState {
  lines: CartLine[]
  orderType: OrderType
}

export type CartAction =
  | { type: 'add'; lineId: string; productId: string; selection: Selection; quantity: number }
  | { type: 'update'; lineId: string; selection: Selection; quantity: number }
  | { type: 'setQuantity'; lineId: string; quantity: number }
  | { type: 'remove'; lineId: string }
  | { type: 'clear' }
  | { type: 'setOrderType'; orderType: OrderType }

export const MAX_QUANTITY = 50

const clampQty = (q: number) => Math.min(MAX_QUANTITY, Math.max(0, Math.floor(q)))

export const initialCartState: CartState = { lines: [], orderType: 'delivery' }

function withoutLine(state: CartState, lineId: string): CartState {
  return { ...state, lines: state.lines.filter((l) => l.lineId !== lineId) }
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'add': {
      const quantity = clampQty(action.quantity)
      if (quantity === 0) return state
      const existing = state.lines.find(
        (l) => l.productId === action.productId && sameSelection(l.selection, action.selection),
      )
      if (existing) {
        return {
          ...state,
          lines: state.lines.map((l) =>
            l.lineId === existing.lineId ? { ...l, quantity: clampQty(l.quantity + quantity) } : l,
          ),
        }
      }
      const line: CartLine = {
        lineId: action.lineId,
        productId: action.productId,
        quantity,
        selection: action.selection,
      }
      return { ...state, lines: [...state.lines, line] }
    }
    case 'update': {
      const quantity = clampQty(action.quantity)
      if (quantity === 0) return withoutLine(state, action.lineId)
      return {
        ...state,
        lines: state.lines.map((l) =>
          l.lineId === action.lineId ? { ...l, selection: action.selection, quantity } : l,
        ),
      }
    }
    case 'setQuantity': {
      const quantity = clampQty(action.quantity)
      if (quantity === 0) return withoutLine(state, action.lineId)
      return { ...state, lines: state.lines.map((l) => (l.lineId === action.lineId ? { ...l, quantity } : l)) }
    }
    case 'remove':
      return withoutLine(state, action.lineId)
    case 'clear':
      return { ...state, lines: [] }
    case 'setOrderType':
      return { ...state, orderType: action.orderType }
  }
}

/** Shape check for data loaded from localStorage. */
export function isCartState(value: unknown): value is CartState {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Partial<CartState>
  return (
    (v.orderType === 'delivery' || v.orderType === 'pickup') &&
    Array.isArray(v.lines) &&
    v.lines.every(
      (l) =>
        typeof l?.lineId === 'string' &&
        typeof l.productId === 'string' &&
        typeof l.quantity === 'number' &&
        typeof l.selection === 'object' &&
        l.selection !== null &&
        typeof l.selection.options === 'object' &&
        Array.isArray(l.selection.addonIds) &&
        Array.isArray(l.selection.removals) &&
        typeof l.selection.note === 'string',
    )
  )
}
