/**
 * Restaurant settings. Change these values to match the real restaurant.
 * Nothing here is secret: it all ships to the browser.
 */
export const RESTAURANT = {
  name: 'IN OUT Shawarma',
  nameAr: 'ان اوت شاورما',
  slogan: 'اختيارك الأفضل',
  /** WhatsApp number that receives orders: international format, digits only (no +, no spaces). */
  whatsappNumber: '970594934134',
  /** Phone for calls and WhatsApp, as shown to customers and used in tel: links. */
  phone: {
    display: '059 493 4134',
    international: '+970594934134',
  },
  social: {
    facebook: 'https://www.facebook.com/inoutshawarmapal',
    instagram: 'https://www.instagram.com/inoutshawarma',
    tiktok: 'https://www.tiktok.com/@inoutshawarma0',
  },
  /** Delivery fee in shekels. TODO: confirm with the owner. */
  deliveryFee: 10,
  currency: '₪',
  /** 24h "HH:MM". Closing time may be after midnight. TODO: confirm. */
  openTime: '11:00',
  closeTime: '02:00',
} as const
