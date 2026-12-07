import type { Product } from '../types'

const DIACRITICS = /[ً-ٰٟـ]/g // tashkeel, superscript alef, tatweel
const ARABIC_DIGITS = /[٠-٩]/g

/**
 * Folds the spelling differences people make when typing Arabic, so "ارز", "أرز" and "الأرز" all match:
 * hamza forms of alef, taa marbuta / haa / alef at the end of a word, alef maqsura, hamza on waw/yaa,
 * diacritics, Arabic-Indic digits and letter case.
 */
export function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .replace(DIACRITICS, '')
    .replace(ARABIC_DIGITS, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[ةها](?=\s|$)/g, 'ه') // شاورما / شاورمه / شاورمة
    .replace(/\s+/g, ' ')
    .trim()
}

/** Drops the Arabic definite article so "الأرز" also finds "أرز". */
function withoutArticle(word: string): string {
  return word.length > 3 && word.startsWith('ال') ? word.slice(2) : word
}

/** True when every word of the query appears in the product's name, description or category. */
export function productMatches(product: Product, query: string, categoryName = ''): boolean {
  const words = normalizeSearchText(query).split(' ').filter(Boolean).map(withoutArticle)
  if (words.length === 0) return true
  const haystack = normalizeSearchText(`${product.name} ${product.description} ${categoryName}`)
  return words.every((word) => haystack.includes(word))
}
