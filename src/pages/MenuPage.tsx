import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SearchX } from 'lucide-react'
import { CATEGORIES, PRODUCTS } from '../data/menu'
import type { CategoryId, Product } from '../types'
import { useProductSheet } from '../hooks/useProductSheet'
import { ProductRow } from '../components/ProductCard'

function matches(product: Product, query: string): boolean {
  if (!query) return true
  const haystack = `${product.name} ${product.description}`.toLowerCase()
  return haystack.includes(query.toLowerCase())
}

function isCategoryId(value: string | null): value is CategoryId {
  return CATEGORIES.some((c) => c.id === value)
}

export function MenuPage() {
  const [params, setParams] = useSearchParams()
  const { openProduct } = useProductSheet()
  const query = (params.get('q') ?? '').trim()
  const catParam = params.get('cat')
  const activeCat = isCategoryId(catParam) ? catParam : null
  const tabsRef = useRef<HTMLDivElement>(null)

  // Keep the selected category tab visible in the horizontal strip.
  useEffect(() => {
    const active = tabsRef.current?.querySelector<HTMLElement>('.is-on')
    active?.scrollIntoView?.({ inline: 'nearest', block: 'nearest' })
  }, [activeCat])

  const setParam = (key: 'q' | 'cat', value: string | null) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const sections = CATEGORIES.filter((c) => !activeCat || c.id === activeCat)
    .map((c) => ({ category: c, products: PRODUCTS.filter((p) => p.categoryId === c.id && matches(p, query)) }))
    .filter((s) => s.products.length > 0)

  return (
    <main className="page page--menu">
      <div className="menu-head">
        <h1>المنيو</h1>
        <label className="search search--soft">
          <Search size={20} aria-hidden />
          <input
            type="search"
            aria-label="ابحث في المنيو"
            placeholder="ابحث عن شاورما، باشكا، بوكس..."
            value={params.get('q') ?? ''}
            onChange={(e) => setParam('q', e.target.value || null)}
          />
        </label>
        <div className="chip-scroll" role="tablist" ref={tabsRef} aria-label="الأقسام">
          <button
            type="button"
            role="tab"
            aria-selected={!activeCat}
            className={`chip chip--tab${!activeCat ? ' is-on' : ''}`}
            onClick={() => setParam('cat', null)}
          >
            الكل
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={activeCat === c.id}
              className={`chip chip--tab${activeCat === c.id ? ' is-on' : ''}`}
              onClick={() => setParam('cat', c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {sections.length === 0 ? (
        <div className="empty-state">
          <SearchX size={40} aria-hidden />
          <h2>ما لقينا "{query}"</h2>
          <p>جرّب كلمة ثانية أو تصفح كل الأقسام.</p>
          <button type="button" className="btn btn--yellow" onClick={() => setParams({}, { replace: true })}>
            عرض كل المنيو
          </button>
        </div>
      ) : (
        sections.map(({ category, products }) => (
          <section key={category.id} className="menu-section" aria-labelledby={`sec-${category.id}`}>
            <h2 id={`sec-${category.id}`} className="menu-section__title">
              {category.name}
            </h2>
            <div className="menu-section__list">
              {products.map((p) => (
                <ProductRow key={p.id} product={p} onOpen={openProduct} />
              ))}
            </div>
          </section>
        ))
      )}
    </main>
  )
}
