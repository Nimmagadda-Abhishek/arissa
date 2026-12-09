import Policy from './pages/Policy'
import Profile from './pages/Profile'
import Login from './pages/Login'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import NotFound from './pages/NotFound'

const homeHref = import.meta.env.BASE_URL
const path = window.location.pathname.replace(/\/+$/, '')
const homePath = new URL(homeHref, window.location.origin).pathname.replace(/\/+$/, '')
const isHome = path === homePath || path === homePath + '/index.html'
const isProducts = path === homePath + '/products'
const isSearch = path === homePath + '/search'
const isBulkCatering = path === homePath + '/bulk-catering'
const isCart = path === homePath + '/cart'
const isCheckout = path === homePath + '/checkout'
const isConfirmation = path === homePath + '/order-confirmation'
const orderPrefix = homePath + '/orders/'
const orderReference = path.startsWith(orderPrefix) ? path.slice(orderPrefix.length) : ''
const isProfile = path === homePath + '/profile'
const productPrefix = homePath + '/products/'
const productSlug = path.startsWith(productPrefix) ? path.slice(productPrefix.length) : ''
const collectionPrefix = homePath + '/collections/'
const collectionSlug = path.startsWith(collectionPrefix) ? path.slice(collectionPrefix.length) : ''
const policyKind = path === homePath + '/terms-and-conditions' ? 'terms' : path === homePath + '/privacy-policy' ? 'privacy' : null
const isSignup = path === homePath + '/signup'
const isLogin = path === homePath + '/login' || isSignup
if (isLogin) document.title = (isSignup ? 'Create account' : 'Sign in') + ' | Arissa'
else if (isProducts) document.title = 'Shop the pantry | Arissa'
else if (isBulkCatering) document.title = 'Bulk & Catering | Arissa'
else if (isCart) document.title = 'Your cart | Arissa'
else if (isCheckout) document.title = 'Payment | Arissa'
else if (isProfile) document.title = 'My account | Arissa'
else if (isConfirmation) document.title = 'Order confirmation preview | Arissa'
else if (orderReference) document.title = 'Order details | Arissa'
else if (policyKind) document.title = (policyKind === 'terms' ? 'Terms & Conditions' : 'Privacy Policy') + ' | Arissa'
else if (isSearch) document.title = 'Search the pantry | Arissa'
else if (!isHome) document.title = 'Page not found | Arissa'

const page = policyKind ? <Policy kind={policyKind} /> : isProfile ? <Profile /> : isHome || isProducts || isSearch || isBulkCatering || isCart || isCheckout || isConfirmation || orderReference || productSlug || collectionSlug ? <App showProducts={isProducts} showSearch={isSearch} showBulkCatering={isBulkCatering} showCart={isCart} showCheckout={isCheckout} showConfirmation={isConfirmation} orderReference={orderReference} productSlug={productSlug} collectionSlug={collectionSlug} /> : isLogin
  ? <Login homeHref={homeHref} signup={isSignup} />
  : <NotFound homeHref={homeHref} />

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {page}
  </StrictMode>,
)
