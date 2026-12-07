import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Clock, Search } from 'lucide-react'
import { CATEGORIES, FEATURED_PRODUCT_ID, PRODUCTS, getProduct } from '../data/menu'
import { RESTAURANT } from '../config'
import { isOpenAt } from '../lib/hours'
import { formatPrice } from '../lib/pricing'
import { useCart } from '../state/CartContext'
import { useProductSheet } from '../hooks/useProductSheet'
import { OrderTypeToggle } from '../components/OrderTypeToggle'
import { ProductCard } from '../components/ProductCard'
import { Logo } from '../components/Logo'
import coverImg from '../assets/images/cover.jpg'

const BLANK_PIXEL = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='

export function HomePage() {
  const navigate = useNavigate()
  const { orderType, setOrderType } = useCart()
  const { openProduct } = useProductSheet()
  const [query, setQuery] = useState('')
  const isOpen = isOpenAt(new Date(), RESTAURANT.openTime, RESTAURANT.closeTime)
  const featured = getProduct(FEATURED_PRODUCT_ID)
  const popular = PRODUCTS.filter((p) => p.popular)

  const statusPill = (
    <span className={`status-pill${isOpen ? '' : ' is-closed'}`}>
      <Clock size={14} aria-hidden />
      {isOpen ? `مفتوح · لحد ${RESTAURANT.closeTime}` : `مسكّر · بنفتح ${RESTAURANT.openTime}`}
    </span>
  )

  const handleSearch = (e: FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/menu?q=${encodeURIComponent(q)}` : '/menu')
  }

  return (
    <main className="page page--home">
      <section className="hero-block">
        {/* Wide screens only. Phones get the 1x1 placeholder, so they never download the banner. */}
        <picture className="hero-block__cover">
          <source media="(min-width: 768px)" srcSet={coverImg} />
          <img
            src={BLANK_PIXEL}
            alt={`${RESTAURANT.nameAr} — ${RESTAURANT.slogan}، خدمة التوصيل متوفرة`}
            width={1600}
            height={600}
          />
        </picture>
        <div className="hero-block__content">
          <div className="hero-block__top">
            <Logo size="lg" />
            {statusPill}
          </div>
          <div className="hero-block__intro">
            <h1 className="hero-block__title">
              شاورما على أصولها،
              <br className="hero-block__break" /> بطريقتك إنت.
            </h1>
            <p className="hero-block__lead">خصّص طلبك بالإضافات والملاحظات، وطلبك بيوصل المطعم على واتساب بثواني.</p>
          </div>
          <div className="hero-block__bar">
            <form className="search" role="search" onSubmit={handleSearch}>
              <Search size={20} aria-hidden />
              <input
                type="search"
                aria-label="ابحث في المنيو"
                placeholder="شو بدك تاكل اليوم؟ شاورما، باشكا، أرز…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </form>
            <OrderTypeToggle value={orderType} onChange={setOrderType} />
            <div className="hero-block__bar-status">{statusPill}</div>
            <Link to="/menu" className="btn btn--dark hero-block__cta">
              اطلب الآن
              <ArrowLeft size={18} aria-hidden />
            </Link>
          </div>
        </div>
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
    </main>
  )
}
