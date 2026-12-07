import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react'
import type { OrderType, Selection } from '../types'
import { cartReducer, initialCartState, isCartState, type CartState } from './cartReducer'
import { cartTotals, type CartTotals } from '../lib/pricing'
import { getProduct } from '../data/menu'
import { makeId, readJson, writeJson } from '../lib/storage'

const STORAGE_KEY = 'inout.cart.v1'

interface CartContextValue extends CartState {
  totals: CartTotals
  addItem: (productId: string, selection: Selection, quantity: number) => void
  updateItem: (lineId: string, selection: Selection, quantity: number) => void
  setQuantity: (lineId: string, quantity: number) => void
  removeItem: (lineId: string) => void
  clear: () => void
  setOrderType: (orderType: OrderType) => void
}

const CartContext = createContext<CartContextValue | null>(null)

function loadCart(): CartState {
  const saved = readJson(STORAGE_KEY, isCartState, initialCartState)
  // Drop lines whose product was removed from the menu since the last visit.
  return { ...saved, lines: saved.lines.filter((l) => getProduct(l.productId)) }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, loadCart)

  useEffect(() => {
    writeJson(STORAGE_KEY, state)
  }, [state])

  const value = useMemo<CartContextValue>(
    () => ({
      ...state,
      totals: cartTotals(state.lines, state.orderType === 'delivery'),
      addItem: (productId, selection, quantity) =>
        dispatch({ type: 'add', lineId: makeId(), productId, selection, quantity }),
      updateItem: (lineId, selection, quantity) => dispatch({ type: 'update', lineId, selection, quantity }),
      setQuantity: (lineId, quantity) => dispatch({ type: 'setQuantity', lineId, quantity }),
      removeItem: (lineId) => dispatch({ type: 'remove', lineId }),
      clear: () => dispatch({ type: 'clear' }),
      setOrderType: (orderType) => dispatch({ type: 'setOrderType', orderType }),
    }),
    [state],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>')
  return ctx
}
