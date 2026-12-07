import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Clock, Search } from 'lucide-react'
import { CATEGORIES, FEATURED_PRODUCT_ID, PRODUCTS, getProduct } from '../data/menu'
import { RESTAURANT } from '../config'
import { isOpenAt } from '../lib/hours'
import { formatPrice } from '../lib/pricing'
import { useCart } from '../state/CartContext'
import { useProductSheet } from '../hooks/useProductSheet'
import { OrderTypeToggle } from '../components/OrderTypeToggle'
import { ProductCard } from '../components/ProductCard'
import { Logo } from '../components/Logo'
import heroImg from '../assets/images/shawarma-wrap.jpg'

export function HomePage() {
  const navigate = useNavigate()
  const { orderType, setOrderType } = useCart()
  const { openProduct } = useProductSheet()
  const [query, setQuery] = useState('')
  const isOpen = isOpenAt(new Date(), RESTAURANT.openTime, RESTAURANT.closeTime)
  const featured = getProduct(FEATURED_PRODUCT_ID)
  const popular = PRODUCTS.filter((p) => p.popular)

  const handleSearch = (e: FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/menu?q=${encodeURIComponent(q)}` : '/menu')
  }

  return (
    <main className="page page--home">
      <section className="hero-block">
        <div className="hero-block__content">
          <div className="hero-block__top">
            <Logo />
            <span className={`status-pill${isOpen ? '' : ' is-closed'}`}>
              <Clock size={14} aria-hidden />
              {isOpen ? `مفتوح · لحد ${RESTAURANT.closeTime}` : `مسكّر · بنفتح ${RESTAURANT.openTime}`}
            </span>
          </div>
          <h1 className="hero-block__title">
            شاورما على أصولها،
            <br />
            بطريقتك إنت.
          </h1>
          <form className="search" role="search" onSubmit={handleSearch}>
            <Search size={20} aria-hidden />
            <input
              type="search"
              aria-label="ابحث في المنيو"
              placeholder="شو بدك تاكل اليوم؟"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </form>
          <OrderTypeToggle value={orderType} onChange={setOrderType} />
        </div>
        {/* Wide screens only (hidden by CSS on phones; lazy so phones never download it). */}
        <img className="hero-block__photo" src={heroImg} alt="ساندويش شاورما" width={560} height={560} loading="lazy" />
      </section>

      <section className="section" aria-labelledby="cats-title">
        <div className="section__head">
          <h2 id="cats-title">الأقسام</h2>
        </div>
        <div className="cat-tiles">
          {CATEGORIES.map((c) => (
            <Link key={c.id} to={`/menu?cat=${c.id}`} className="cat-tile">
              <span className="cat-tile__ring">
                <img src={c.image} alt="" width={64} height={64} loading="lazy" />
              </span>
              <span className="cat-tile__name">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {featured && (
        <section className="section">
          <button type="button" className="promo" onClick={() => openProduct(featured.id)}>
            <img className="promo__photo" src={featured.image} alt="" width={400} height={267} />
            <span className="promo__content">
              <span className="promo__kicker">للعزايم والسهرات</span>
              <span className="promo__title">{featured.name}</span>
              <span className="promo__desc">عربي + باشكا + بطاطا</span>
              <span className="promo__cta">من {formatPrice(featured.basePrice)}</span>
            </span>
          </button>
        </section>
      )}

      <section className="section" aria-labelledby="popular-title">
        <div className="section__head">
          <h2 id="popular-title">الأكثر طلباً</h2>
          <Link to="/menu" className="section__link">
            عرض الكل
          </Link>
        </div>
        <div className="product-grid">
          {popular.map((p) => (
            <ProductCard key={p.id} product={p} onOpen={openProduct} />
          ))}
        </div>
      </section>

      <footer className="site-footer">
        <p>
          {RESTAURANT.nameAr} · {RESTAURANT.name}
        </p>
        <p>
          ساعات العمل يومياً من {RESTAURANT.openTime} لحد {RESTAURANT.closeTime}
        </p>
      </footer>
    </main>
  )
}
