import type { CartLine, OrderLineSnapshot, Product, Selection } from '../types'
import { getProduct } from '../data/menu'
import { RESTAURANT } from '../config'

/** Default selection: first choice of every required group, nothing else. */
export function defaultSelection(product: Product): Selection {
  const options: Record<string, string> = {}
  for (const group of product.optionGroups) {
    options[group.id] = group.choices[0].id
  }
  return { options, addonIds: [], removals: [], note: '' }
}

/** Price of one unit with its options and add-ons. Unknown ids are ignored. */
export function unitPrice(product: Product, selection: Selection): number {
  let price = product.basePrice
  for (const group of product.optionGroups) {
    const choice = group.choices.find((c) => c.id === selection.options[group.id])
    price += choice?.priceDelta ?? 0
  }
  for (const addon of product.addons) {
    if (selection.addonIds.includes(addon.id)) price += addon.price
  }
  return price
}

export function lineTotal(line: CartLine): number {
  const product = getProduct(line.productId)
  return product ? unitPrice(product, line.selection) * line.quantity : 0
}

export interface CartTotals {
  itemCount: number
  subtotal: number
  deliveryFee: number
  total: number
}

export function cartTotals(lines: CartLine[], isDelivery: boolean): CartTotals {
  const subtotal = lines.reduce((sum, line) => sum + lineTotal(line), 0)
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0)
  const deliveryFee = isDelivery && itemCount > 0 ? RESTAURANT.deliveryFee : 0
  return { itemCount, subtotal, deliveryFee, total: subtotal + deliveryFee }
}

export interface SelectionLabels {
  options: string[]
  addons: string[]
  removals: string[]
}

export function describeSelection(product: Product, selection: Selection): SelectionLabels {
  const options = product.optionGroups
    .map((g) => g.choices.find((c) => c.id === selection.options[g.id])?.label)
    .filter((label): label is string => Boolean(label))
  const addons = product.addons.filter((a) => selection.addonIds.includes(a.id)).map((a) => a.label)
  return { options, addons, removals: [...selection.removals] }
}

export function snapshotLine(line: CartLine): OrderLineSnapshot | null {
  const product = getProduct(line.productId)
  if (!product) return null
  const labels = describeSelection(product, line.selection)
  return {
    name: product.name,
    quantity: line.quantity,
    unitPrice: unitPrice(product, line.selection),
    ...labels,
    note: line.selection.note.trim(),
  }
}

function sameItems(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false
  const sortedB = [...b].sort()
  return [...a].sort().every((v, i) => v === sortedB[i])
}

/** Two selections are the same order item if every choice matches. */
export function sameSelection(a: Selection, b: Selection): boolean {
  const keys = new Set([...Object.keys(a.options), ...Object.keys(b.options)])
  for (const key of keys) {
    if (a.options[key] !== b.options[key]) return false
  }
  return sameItems(a.addonIds, b.addonIds) && sameItems(a.removals, b.removals) && a.note.trim() === b.note.trim()
}

/** "1 صنف" / "3 أصناف" */
export function formatItemCount(count: number): string {
  return `${count} ${count === 1 ? 'صنف' : 'أصناف'}`
}

export function formatPrice(amount: number): string {
  return `${amount} ${RESTAURANT.currency}`
}
