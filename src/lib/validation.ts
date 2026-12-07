import type { CustomerDetails, OrderType } from '../types'

export type FieldErrors = Partial<Record<'name' | 'phone' | 'address' | 'scheduledTime', string>>

/** Local mobile numbers: 05XXXXXXXX, or with 970/972 country code. */
const PHONE_RE = /^(?:\+?97[02]|0)5\d{8}$/

export function normalizePhone(phone: string): string {
  return phone.replace(/[\s-]/g, '')
}

export function validateCustomer(details: CustomerDetails, orderType: OrderType): FieldErrors {
  const errors: FieldErrors = {}
  if (details.name.trim().length < 2) errors.name = 'اكتب اسمك'
  if (!PHONE_RE.test(normalizePhone(details.phone))) errors.phone = 'رقم الجوال غير صحيح (مثال: 0591234567)'
  if (orderType === 'delivery' && details.address.trim().length < 5) errors.address = 'اكتب العنوان بالتفصيل'
  if (details.timing === 'scheduled' && !details.scheduledTime) errors.scheduledTime = 'اختار وقت الطلب'
  return errors
}
