import { Component, useEffect, type ReactNode } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { CartProvider, useCart } from './state/CartContext'
import { ToastProvider } from './state/ToastContext'
import { BottomNav } from './components/BottomNav'
import { TopNav } from './components/TopNav'
import { CartFab } from './components/CartFab'
import { SiteFooter } from './components/SiteFooter'
import { ProductSheetController } from './components/product-sheet/ProductSheetController'
import { HomePage } from './pages/HomePage'
import { MenuPage } from './pages/MenuPage'
import { CartPage } from './pages/CartPage'
import { OrderPage } from './pages/OrderPage'
import { OrdersPage } from './pages/OrdersPage'
import { usePageMeta } from './hooks/usePageMeta'

/** Pages with their own sticky button at the bottom hide the phone nav bar and the floating cart button. */
const NAV_HIDDEN_PREFIXES = ['/cart', '/order/']

function Shell() {
  const { pathname } = useLocation()
  const { totals } = useCart()
  usePageMeta(pathname)
  const showNav = !NAV_HIDDEN_PREFIXES.some((p) => pathname.startsWith(p))
  const showFab = showNav && totals.itemCount > 0
  // A new page starts at the top (query changes such as ?item= keep the scroll position).
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const className = ['app', showNav && 'app--with-nav', showFab && 'app--with-fab'].filter(Boolean).join(' ')
  return (
    <div className={className}>
      <TopNav />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/order/:id" element={<OrderPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route
          path="*"
          element={
            <main className="page empty-state">
              <h1>الصفحة مش موجودة</h1>
              <Link to="/" className="btn btn--yellow">
                الرئيسية
              </Link>
            </main>
          }
        />
      </Routes>
      {showNav && <SiteFooter />}
      {showNav && <BottomNav />}
      {showFab && <CartFab />}
      <ProductSheetController />
    </div>
  )
}

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <main className="page empty-state">
        <h1>صار في خطأ</h1>
        <p>حدّث الصفحة وجرّب مرة ثانية.</p>
        <button type="button" className="btn btn--yellow" onClick={() => window.location.assign('/')}>
          الرئيسية
        </button>
      </main>
    )
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ToastProvider>
          <CartProvider>
            <Shell />
          </CartProvider>
        </ToastProvider>
      </BrowserRouter>
    </ErrorBoundary>
  )
}
