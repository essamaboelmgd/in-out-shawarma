import { describe, expect, it } from 'vitest'
import { normalizeSearchText, productMatches } from './search'
import { PRODUCTS, getProduct } from '../data/menu'

const rice = getProduct('schnitzel-rice')!
const find = (query: string) => PRODUCTS.filter((p) => productMatches(p, query)).map((p) => p.id)

describe('normalizeSearchText', () => {
  it('treats every alef form the same', () => {
    expect(normalizeSearchText('أرز')).toBe(normalizeSearchText('ارز'))
    expect(normalizeSearchText('إرز')).toBe(normalizeSearchText('آرز'))
  })

  it('ignores diacritics, tatweel and case', () => {
    expect(normalizeSearchText('شَاوِرْمـــا')).toBe(normalizeSearchText('شاورما'))
    expect(normalizeSearchText('IN OUT Box')).toBe('in out box')
  })
})

describe('productMatches', () => {
  it('finds the rice meal however rice is written', () => {
    for (const q of ['ارز', 'أرز', 'إرز', 'الأرز', 'الارز', 'أَرُز']) {
      expect(productMatches(rice, q), q).toBe(true)
    }
  })

  it('accepts the common spellings of shawarma', () => {
    for (const q of ['شاورما', 'شاورمه', 'شاورمة']) {
      expect(find(q), q).toContain('shawarma-beef')
    }
  })

  it('matches multiple words in any order', () => {
    expect(find('دجاج شاورما')).toContain('shawarma-chicken')
    expect(find('عجل شاورما')).not.toContain('shawarma-chicken')
  })

  it('searches the category name and English names', () => {
    expect(productMatches(rice, 'شنيتسل', 'شنيتسل')).toBe(true)
    expect(find('box')).toEqual(['inout-box'])
  })

  it('matches everything for an empty query and nothing for nonsense', () => {
    expect(find('   ')).toHaveLength(PRODUCTS.length)
    expect(find('بيتزا')).toEqual([])
  })
})
