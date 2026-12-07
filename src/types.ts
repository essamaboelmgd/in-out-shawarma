export type CategoryId = 'shawarma' | 'bashka' | 'schnitzel' | 'arabi' | 'boxes'

export interface Category {
  id: CategoryId
  name: string
  image: string
}

/** A choice inside an option group. `priceDelta` is added to the product base price. */
export interface OptionChoice {
  id: string
  label: string
  priceDelta: number
}

/** A required single-choice group, e.g. bread type or box size. */
export interface OptionGroup {
  id: string
  title: string
  choices: OptionChoice[]
}

export interface Addon {
  id: string
  label: string
  price: number
}

export interface Product {
  id: string
  categoryId: CategoryId
  name: string
  description: string
  image: string
  basePrice: number
  /** Shows "من" before the price when options change it. */
  priceFrom?: boolean
  badge?: string
  popular?: boolean
  includes?: string[]
  optionGroups: OptionGroup[]
  addons: Addon[]
  removables: string[]
}

export interface Selection {
  /** groupId -> choiceId */
  options: Record<string, string>
  addonIds: string[]
  removals: string[]
  note: string
}

export interface CartLine {
  lineId: string
  productId: string
  quantity: number
  selection: Selection
}

export type OrderType = 'delivery' | 'pickup'
export type PaymentMethod = 'cash' | 'card'
export type OrderTiming = 'asap' | 'scheduled'

export interface CustomerDetails {
  name: string
  phone: string
  address: string
  timing: OrderTiming
  scheduledTime: string
  payment: PaymentMethod
}

/** A frozen copy of a cart line, kept with past orders so it survives menu changes. */
export interface OrderLineSnapshot {
  name: string
  quantity: number
  unitPrice: number
  options: string[]
  addons: string[]
  removals: string[]
  note: string
}

export interface Order {
  id: string
  number: number
  createdAt: string
  orderType: OrderType
  customer: CustomerDetails
  lines: OrderLineSnapshot[]
  subtotal: number
  deliveryFee: number
  total: number
}
