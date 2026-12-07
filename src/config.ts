/**
 * Restaurant settings. Contact details, address and social links come from .env (see .env.example),
 * so they can change without touching the code. Nothing here is secret: it all ships to the browser.
 */

/** The .env keys this file reads. Every one is optional; missing ones keep the defaults below. */
export interface RestaurantEnv {
  VITE_PHONE?: string
  VITE_WHATSAPP?: string
  VITE_ADDRESS?: string
  VITE_ADDRESS_CITY?: string
  VITE_MAP_URL?: string
  VITE_FACEBOOK_URL?: string
  VITE_INSTAGRAM_URL?: string
  VITE_TIKTOK_URL?: string
}

const DEFAULTS = {
  phone: '+970594934134',
  facebook: 'https://www.facebook.com/inoutshawarmapal',
  instagram: 'https://www.instagram.com/inoutshawarma',
  tiktok: 'https://www.tiktok.com/@inoutshawarma0',
}

/** Palestinian / Israeli mobile: 05XXXXXXXX locally, 9 digits after the 970 or 972 country code. */
const MOBILE_RE = /^(?:00)?(97[02])?0?(5\d{8})$/

function parsePhone(value: string, key: string) {
  const match = value.replace(/[^\d]/g, '').match(MOBILE_RE)
  if (!match) throw new Error(`${key} must be a mobile number such as +970594934134 or 0594934134 (got "${value}")`)
  const country = match[1] ?? '970'
  const local = match[2]
  return {
    digits: `${country}${local}`,
    display: `0${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5)}`,
    international: `+${country}${local}`,
  }
}

function httpsUrl(value: string | undefined, key: string, fallback = ''): string {
  const url = value?.trim()
  if (!url) return fallback
  if (!/^https:\/\/[^\s"<>]+$/.test(url)) throw new Error(`${key} must be a full https:// link (got "${url}")`)
  return url
}

/** Builds the restaurant settings from .env values. Throws with the key name when a value is malformed. */
export function buildRestaurant(env: RestaurantEnv) {
  const phone = parsePhone(env.VITE_PHONE?.trim() || DEFAULTS.phone, 'VITE_PHONE')
  const whatsapp = env.VITE_WHATSAPP?.trim() ? parsePhone(env.VITE_WHATSAPP, 'VITE_WHATSAPP') : phone
  return {
    name: 'IN OUT Shawarma',
    nameAr: 'ان اوت شاورما',
    slogan: 'اختيارك الأفضل',
    /** WhatsApp number that receives orders: international format, digits only (no +, no spaces). */
    whatsappNumber: whatsapp.digits,
    /** Phone for calls, as shown to customers and used in tel: links. */
    phone: { display: phone.display, international: phone.international },
    /** Shown in the footer and search results only when set. */
    address: {
      text: env.VITE_ADDRESS?.trim() ?? '',
      city: env.VITE_ADDRESS_CITY?.trim() ?? '',
      mapUrl: httpsUrl(env.VITE_MAP_URL, 'VITE_MAP_URL'),
    },
    social: {
      facebook: httpsUrl(env.VITE_FACEBOOK_URL, 'VITE_FACEBOOK_URL', DEFAULTS.facebook),
      instagram: httpsUrl(env.VITE_INSTAGRAM_URL, 'VITE_INSTAGRAM_URL', DEFAULTS.instagram),
      tiktok: httpsUrl(env.VITE_TIKTOK_URL, 'VITE_TIKTOK_URL', DEFAULTS.tiktok),
    },
    /** Delivery fee in shekels. TODO: confirm with the owner. */
    deliveryFee: 10,
    currency: '₪',
    /** 24h "HH:MM". Closing time may be after midnight. TODO: confirm. */
    openTime: '11:00',
    closeTime: '02:00',
  } as const
}

export type Restaurant = ReturnType<typeof buildRestaurant>

// import.meta.env is missing while vite.config.ts loads this file; the build plugin passes its own values then.
export const RESTAURANT: Restaurant = buildRestaurant((import.meta.env as RestaurantEnv | undefined) ?? {})
