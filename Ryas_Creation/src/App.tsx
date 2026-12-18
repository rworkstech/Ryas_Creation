import './css/App.css'
import React, { Suspense, lazy, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Header from './components/Header.tsx'
import Footer from './components/Footer.tsx'
import Home from './pages/Home'
import Shop from './pages/Shop'
import About from './pages/About'
import Contact from './pages/Contact'
import RefundPolicy from './pages/RefundPolicy'
import PrivacyPolicy from './pages/PrivacyPolicy'
import Cart from './pages/Cart'
import OrderConfirmed from './pages/OrderConfirmed'
import NotFound from './pages/NotFound'
import ProductPage from './pages/ProductPage'
import { PATHS } from './site'

// The admin page is only downloaded when someone opens /admin
const Admin = lazy(() => import('./admin/Admin'))

const TITLES: Record<string, string> = {
  [PATHS.home]: 'Custom Printing & Personalized Gifts | Ryas Creation',
  [PATHS.shop]: 'Shop Unique Custom Gifts | Ryas Creation',
  [PATHS.about]: 'Personalized Items & Custom T-Shirts | Ryas Creation',
  [PATHS.contact]: 'Contact Ryas Creation custom printing today | Ryas Creation',
  [PATHS.refund]: 'Refund policy | Ryas Creation',
  [PATHS.privacy]: 'Privacy policy | Ryas Creation',
  [PATHS.cart]: 'Your bag | Ryas Creation',
  [PATHS.orderConfirmed]: 'Thank you for your order | Ryas Creation',
}

/** Scroll to the top and update the tab title whenever the page changes. */
function RouteEffects(): null {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
    // Pages not listed here (products, 404) set their own title
    if (TITLES[pathname]) document.title = TITLES[pathname]
  }, [pathname])
  return null
}

function App(): React.JSX.Element {
  const { pathname } = useLocation()

  if (pathname === PATHS.admin || pathname.startsWith(`${PATHS.admin}/`)) {
    return (
      <>
        <RouteEffects />
        <Suspense
          fallback={
            <div className="site-loading" aria-busy="true" aria-label="Loading">
              <span className="spinner" />
            </div>
          }
        >
          <Routes>
            <Route path={`${PATHS.admin}/*`} element={<Admin />} />
          </Routes>
        </Suspense>
      </>
    )
  }

  return (
    <div className="site-root">
      <RouteEffects />
      <Header />
      <Routes>
        <Route index element={<Home />} />
        <Route path={PATHS.shop} element={<Shop />} />
        <Route path={PATHS.about} element={<About />} />
        <Route path={PATHS.contact} element={<Contact />} />
        <Route path={PATHS.refund} element={<RefundPolicy />} />
        <Route path={PATHS.privacy} element={<PrivacyPolicy />} />
        <Route path={PATHS.cart} element={<Cart />} />
        <Route path={PATHS.orderConfirmed} element={<OrderConfirmed />} />
        {/* short aliases */}
        <Route path="/shop" element={<Navigate to={PATHS.shop} replace />} />
        <Route path="/about" element={<Navigate to={PATHS.about} replace />} />
        {/* product pages live at /<slug>, like on the old store */}
        <Route path="/:slug" element={<ProductPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </div>
  )
}

export default App
