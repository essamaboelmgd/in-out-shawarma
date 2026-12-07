import { useEffect } from 'react'
import { CATEGORIES, PRODUCTS } from '../data/menu'
import { PAGES, normalizeSiteUrl, type PageMeta } from '../seo'

const SITE_URL = normalizeSiteUrl(import.meta.env.VITE_SITE_URL ?? window.location.origin)
const MENU_SCRIPT_ID = 'menu-structured-data'

/** Picks the head texts for a route. */
export function pageMetaFor(pathname: string): PageMeta {
  if (pathname === '/') return PAGES.home
  if (pathname === '/menu') return PAGES.menu
  if (pathname === '/cart') return PAGES.cart
  if (pathname === '/orders') return PAGES.orders
  if (pathname.startsWith('/order/')) return PAGES.order
  return PAGES.notFound
}

/** Creates the <meta>/<link> tag once, then updates its value. */
function setHeadTag(selector: string, create: () => HTMLElement, attr: string, value: string) {
  let el = document.head.querySelector<HTMLElement>(selector)
  if (!el) {
    el = create()
    document.head.appendChild(el)
  }
  el.setAttribute(attr, value)
}

function meta(key: 'name' | 'property', id: string, content: string) {
  setHeadTag(
    `meta[${key}="${id}"]`,
    () => {
      const el = document.createElement('meta')
      el.setAttribute(key, id)
      return el
    },
    'content',
    content,
  )
}

/** schema.org Menu with every section and item, so search engines can show dishes and prices. */
function menuStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Menu',
    '@id': `${SITE_URL}/menu#menu`,
    name: 'منيو ان اوت شاورما',
    url: `${SITE_URL}/menu`,
    inLanguage: 'ar',
    hasMenuSection: CATEGORIES.map((category) => ({
      '@type': 'MenuSection',
      name: category.name,
      hasMenuItem: PRODUCTS.filter((p) => p.categoryId === category.id).map((p) => ({
        '@type': 'MenuItem',
        name: p.name,
        description: p.description,
        image: new URL(p.image, SITE_URL).href,
        offers: { '@type': 'Offer', price: p.basePrice, priceCurrency: 'ILS' },
      })),
    })),
  }
}

function setMenuStructuredData(isMenu: boolean) {
  const existing = document.getElementById(MENU_SCRIPT_ID)
  if (!isMenu) {
    existing?.remove()
    return
  }
  if (existing) return
  const script = document.createElement('script')
  script.id = MENU_SCRIPT_ID
  script.type = 'application/ld+json'
  script.textContent = JSON.stringify(menuStructuredData())
  document.head.appendChild(script)
}

/** Keeps the page title, description, canonical URL and robots rule in step with the current route. */
export function usePageMeta(pathname: string) {
  useEffect(() => {
    const page = pageMetaFor(pathname)
    const url = `${SITE_URL}${page.path}`
    document.title = page.title
    meta('name', 'description', page.description)
    meta('name', 'robots', page.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large')
    meta('property', 'og:title', page.title)
    meta('property', 'og:description', page.description)
    meta('property', 'og:url', url)
    meta('name', 'twitter:title', page.title)
    meta('name', 'twitter:description', page.description)
    setHeadTag(
      'link[rel="canonical"]',
      () => {
        const el = document.createElement('link')
        el.setAttribute('rel', 'canonical')
        return el
      },
      'href',
      url,
    )
    setMenuStructuredData(pathname === '/menu')
  }, [pathname])
}
