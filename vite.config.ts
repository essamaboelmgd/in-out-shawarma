/// <reference types="vitest/config" />
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import {
  DEFAULT_DESCRIPTION,
  KEYWORDS,
  SITE_TITLE,
  SITEMAP_PAGES,
  normalizeSiteUrl,
  restaurantStructuredData,
} from './src/seo'
import { buildRestaurant, type Restaurant } from './src/config'

/** Used when VITE_SITE_URL is not set. TODO: replace with the real domain once it is bought. */
const FALLBACK_SITE_URL = 'https://inoutshawarma.com'

/** Pages that are private to each visitor and must not be crawled. */
const PRIVATE_PATHS = ['/cart', '/order/', '/orders']

function robotsTxt(siteUrl: string): string {
  return [
    'User-agent: *',
    'Allow: /',
    ...PRIVATE_PATHS.map((path) => `Disallow: ${path}`),
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n')
}

function sitemapXml(siteUrl: string): string {
  const today = new Date().toISOString().slice(0, 10)
  const urls = SITEMAP_PAGES.map(
    ({ path, priority, changefreq }) =>
      `  <url>\n    <loc>${siteUrl}${path}</loc>\n    <lastmod>${today}</lastmod>\n` +
      `    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`,
  )
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
}

/** Escapes text for an HTML attribute or text node. */
function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/**
 * Fills the SEO placeholders in index.html (site URL, title, description, JSON-LD)
 * and writes robots.txt and sitemap.xml, all from one site URL.
 */
function seoPlugin(siteUrl: string, restaurant: Restaurant): Plugin {
  const files: Record<string, { type: string; body: string }> = {
    '/robots.txt': { type: 'text/plain', body: robotsTxt(siteUrl) },
    '/sitemap.xml': { type: 'application/xml', body: sitemapXml(siteUrl) },
  }
  // "<" is escaped so the JSON can never close the script tag early.
  const jsonLd = JSON.stringify(restaurantStructuredData(siteUrl, restaurant)).replace(/</g, '\\u003c')

  return {
    name: 'inout-seo',
    transformIndexHtml(html) {
      return html
        .replaceAll('%SITE_URL%', siteUrl)
        .replaceAll('%SITE_TITLE%', escapeHtml(SITE_TITLE))
        .replaceAll('%SITE_DESCRIPTION%', escapeHtml(DEFAULT_DESCRIPTION))
        .replaceAll('%SITE_KEYWORDS%', escapeHtml(KEYWORDS))
        .replaceAll('%PHONE_DISPLAY%', restaurant.phone.display)
        .replaceAll('%WHATSAPP%', restaurant.whatsappNumber)
        .replace('<!-- %STRUCTURED_DATA% -->', `<script type="application/ld+json">${jsonLd}</script>`)
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = (req as { url?: string }).url
        const file = url ? files[url] : undefined
        if (!file) return next()
        res.setHeader('Content-Type', `${file.type}; charset=utf-8`)
        res.end(file.body)
      })
    },
    generateBundle() {
      for (const [path, { body }] of Object.entries(files)) {
        this.emitFile({ type: 'asset', fileName: path.slice(1), source: body })
      }
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_')
  const siteUrl = normalizeSiteUrl(env.VITE_SITE_URL || FALLBACK_SITE_URL)
  return {
    plugins: [react(), seoPlugin(siteUrl, buildRestaurant(env))],
    define: { 'import.meta.env.VITE_SITE_URL': JSON.stringify(siteUrl) },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      css: false,
    },
  }
})
