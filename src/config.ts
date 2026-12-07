/**
 * Restaurant settings. Change these values to match the real restaurant.
 * Nothing here is secret: it all ships to the browser.
 */
export const RESTAURANT = {
  name: 'IN OUT Shawerma',
  nameAr: 'ان اوت شاورما',
  /**
   * WhatsApp number that receives orders, international format, digits only
   * (no +, no spaces). TODO: replace with the restaurant's real number.
   */
  whatsappNumber: '970000000000',
  /** Delivery fee in shekels. TODO: confirm with the owner. */
  deliveryFee: 10,
  currency: '₪',
  /** 24h "HH:MM". Closing time may be after midnight. TODO: confirm. */
  openTime: '11:00',
  closeTime: '02:00',
} as const
