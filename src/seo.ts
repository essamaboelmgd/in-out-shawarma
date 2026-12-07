/**
 * Search-engine texts for each page. Shared by the app (per-page head tags)
 * and the build plugin (index.html, sitemap.xml, robots.txt), so it must not import images or React.
 */
import { RESTAURANT } from './config'

export const SITE_TITLE = `${RESTAURANT.nameAr} | ${RESTAURANT.name} — شاورما وباشكا وتوصيل`

export const DEFAULT_DESCRIPTION =
  'ان اوت شاورما (IN OUT Shawarma): شاورما عجل ودجاج، باشكا، شنيتسل، عربي وبوكسات للعيلة. ' +
  'اطلب أونلاين وخصّص طلبك بالإضافات والملاحظات، توصيل للبيت أو استلام من المحل، والطلب يوصل المطعم على واتساب.'

export const KEYWORDS = [
  'ان اوت شاورما',
  'IN OUT Shawarma',
  'شاورما',
  'شاورما عجل',
  'شاورما دجاج',
  'باشكا',
  'شنيتسل',
  'عربي شاورما',
  'بوكس شاورما',
  'توصيل شاورما',
  'مطعم شاورما',
  'اطلب أونلاين',
].join(', ')

export interface PageMeta {
  title: string
  description: string
  /** Path without query, used for the canonical URL. */
  path: string
  /** Pages private to the visitor (cart, orders) stay out of search results. */
  noindex?: boolean
}

export const PAGES = {
  home: { title: SITE_TITLE, description: DEFAULT_DESCRIPTION, path: '/' },
  menu: {
    title: `المنيو والأسعار | ${RESTAURANT.nameAr} ${RESTAURANT.name}`,
    description:
      'منيو ان اوت شاورما بالأسعار: شاورما على بيتا ولغة وباجيت، باشكا، شنيتسل، وجبات عربي و IN OUT BOX. ' +
      'اختار الإضافات واكتب ملاحظاتك واطلب أونلاين.',
    path: '/menu',
  },
  cart: { title: `سلتي | ${RESTAURANT.nameAr}`, description: DEFAULT_DESCRIPTION, path: '/cart', noindex: true },
  orders: { title: `طلباتي | ${RESTAURANT.nameAr}`, description: DEFAULT_DESCRIPTION, path: '/orders', noindex: true },
  order: {
    title: `تفاصيل الطلب | ${RESTAURANT.nameAr}`,
    description: DEFAULT_DESCRIPTION,
    path: '/order',
    noindex: true,
  },
  notFound: {
    title: `الصفحة مش موجودة | ${RESTAURANT.nameAr}`,
    description: DEFAULT_DESCRIPTION,
    path: '/404',
    noindex: true,
  },
} satisfies Record<string, PageMeta>

/** Pages listed in sitemap.xml (everything public and indexable). */
export const SITEMAP_PAGES = [
  { path: PAGES.home.path, priority: '1.0', changefreq: 'weekly' },
  { path: PAGES.menu.path, priority: '0.9', changefreq: 'weekly' },
]

/** Removes a trailing slash so URLs join cleanly. */
export function normalizeSiteUrl(url: string): string {
  return url.trim().replace(/\/+$/, '')
}

/** schema.org Restaurant + WebSite data (rich results and the search box in Google). */
export function restaurantStructuredData(siteUrl: string) {
  const url = normalizeSiteUrl(siteUrl)
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'FastFoodRestaurant',
      '@id': `${url}/#restaurant`,
      name: RESTAURANT.name,
      alternateName: [RESTAURANT.nameAr, 'In Out Shawerma', 'ان اوت'],
      slogan: RESTAURANT.slogan,
      description: DEFAULT_DESCRIPTION,
      url: `${url}/`,
      logo: `${url}/logo.png`,
      image: [`${url}/og-image.jpg`, `${url}/logo.png`],
      telephone: RESTAURANT.phone.international,
      servesCuisine: ['شاورما', 'Shawarma', 'Middle Eastern', 'Fast food'],
      priceRange: '₪₪',
      currenciesAccepted: 'ILS',
      acceptsReservations: false,
      hasMenu: `${url}${PAGES.menu.path}`,
      address: { '@type': 'PostalAddress', addressCountry: 'PS' },
      openingHoursSpecification: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: RESTAURANT.openTime,
        closes: RESTAURANT.closeTime,
      },
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: RESTAURANT.phone.international,
        contactType: 'customer service',
        availableLanguage: ['Arabic'],
      },
      sameAs: Object.values(RESTAURANT.social),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${url}/#website`,
      name: RESTAURANT.name,
      alternateName: RESTAURANT.nameAr,
      url: `${url}/`,
      inLanguage: 'ar',
      publisher: { '@id': `${url}/#restaurant` },
      potentialAction: {
        '@type': 'SearchAction',
        target: { '@type': 'EntryPoint', urlTemplate: `${url}${PAGES.menu.path}?q={search_term_string}` },
        'query-input': 'required name=search_term_string',
      },
    },
  ]
}
