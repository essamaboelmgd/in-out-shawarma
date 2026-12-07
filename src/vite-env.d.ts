/// <reference types="vite/client" />

/** Settings read from .env (see .env.example). All optional. */
interface ImportMetaEnv {
  /** Public address of the site, e.g. https://inoutshawarma.com */
  readonly VITE_SITE_URL?: string
  readonly VITE_PHONE?: string
  readonly VITE_WHATSAPP?: string
  readonly VITE_ADDRESS?: string
  readonly VITE_ADDRESS_CITY?: string
  readonly VITE_MAP_URL?: string
  readonly VITE_FACEBOOK_URL?: string
  readonly VITE_INSTAGRAM_URL?: string
  readonly VITE_TIKTOK_URL?: string
}
