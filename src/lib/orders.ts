import type { CartLine, CustomerDetails, Order, OrderType } from '../types'
import { cartTotals, snapshotLine } from './pricing'
import { makeId, readJson, writeJson } from './storage'

const ORDERS_KEY = 'inout.orders.v1'
const CUSTOMER_KEY = 'inout.customer.v1'
const MAX_SAVED_ORDERS = 20
const FIRST_ORDER_NUMBER = 1001

function isOrderList(value: unknown): value is Order[] {
  return (
    Array.isArray(value) &&
    value.every((o) => typeof o?.id === 'string' && typeof o.number === 'number' && Array.isArray(o.lines))
  )
}

export function loadOrders(): Order[] {
  return readJson(ORDERS_KEY, isOrderList, [])
}

export function findOrder(id: string): Order | undefined {
  return loadOrders().find((o) => o.id === id)
}

export function buildOrder(
  lines: CartLine[],
  orderType: OrderType,
  customer: CustomerDetails,
  number: number,
  now: Date = new Date(),
): Order {
  const totals = cartTotals(lines, orderType === 'delivery')
  return {
    id: makeId(),
    number,
    createdAt: now.toISOString(),
    orderType,
    customer: {
      ...customer,
      name: customer.name.trim(),
      address: orderType === 'delivery' ? customer.address.trim() : '',
    },
    lines: lines.map(snapshotLine).filter((l) => l !== null),
    subtotal: totals.subtotal,
    deliveryFee: totals.deliveryFee,
    total: totals.total,
  }
}

/** Creates the order and stores it (newest first) on this device. */
export function placeOrder(lines: CartLine[], orderType: OrderType, customer: CustomerDetails): Order {
  const existing = loadOrders()
  const number = existing.length ? Math.max(...existing.map((o) => o.number)) + 1 : FIRST_ORDER_NUMBER
  const order = buildOrder(lines, orderType, customer, number)
  writeJson(ORDERS_KEY, [order, ...existing].slice(0, MAX_SAVED_ORDERS))
  return order
}

const EMPTY_CUSTOMER: CustomerDetails = {
  name: '',
  phone: '',
  address: '',
  timing: 'asap',
  scheduledTime: '',
  payment: 'cash',
}

function isCustomer(value: unknown): value is CustomerDetails {
  const v = value as Partial<CustomerDetails> | null
  return typeof v?.name === 'string' && typeof v.phone === 'string' && typeof v.address === 'string'
}

/** Remembers name/phone/address so returning customers don't retype them. */
export function loadCustomer(): CustomerDetails {
  return { ...EMPTY_CUSTOMER, ...readJson(CUSTOMER_KEY, isCustomer, EMPTY_CUSTOMER), timing: 'asap', scheduledTime: '' }
}

export function saveCustomer(details: CustomerDetails): void {
  writeJson(CUSTOMER_KEY, {
    name: details.name,
    phone: details.phone,
    address: details.address,
    payment: details.payment,
  })
}
