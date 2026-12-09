import Search from './pages/Search'
import OrderDetails from './pages/OrderDetails'
import { readTestReceipt } from './testReceipt'
import OrderConfirmation from './pages/OrderConfirmation'
import MiniCart from './components/MiniCart'
import Payments from './pages/Payments'
import Cart from './pages/Cart'
import Navbar from './components/Navbar'
import Homeage from './pages/Homeage'
import Products from './pages/Products'
import BulkCatering from './pages/BulkCatering'
import ProductDetail from './pages/ProductDetail'
import NotFound from './pages/NotFound'
import { useEffect, useRef, useState } from 'react'
import millet from './assets/arissa-millet.webp'
import paneer from './assets/arissa-paneer.webp'
import sugar from './assets/arissa-cane-sugar.webp'
import sweets from './assets/arissa-laddoos.webp'
import './App.css'

const categories = [
  { name: 'Millets', slug: 'millets', image: millet, position: 'center', alternateImage: millet, alternatePosition: '36% 70%' },
  { name: 'Plant-based paneer', slug: 'plant-based-paneer', image: paneer, position: 'center', alternateImage: paneer, alternatePosition: '68% 64%' },
  { name: 'Organic sugars', slug: 'organic-sugars', image: sugar, position: 'center', alternateImage: sugar, alternatePosition: '65% 72%' },
  { name: 'Sweets', slug: 'sweets', image: sweets, position: 'center', alternateImage: sweets, alternatePosition: '30% 62%' },
]

const products = [
  { name: 'Organic Foxtail Millet', slug: 'organic-foxtail-millet', description: 'Small golden grains for khichdi, salads, and bowls.', range: 'Millets', price: 189, image: millet, position: 'center' },
  { name: 'Plant-Based Paneer', slug: 'plant-based-paneer', description: 'Firm plant-based cubes for curries and skewers.', range: 'Plant-based paneer', price: 249, image: paneer, position: 'center' },
  { name: 'Organic Cane Sugar', slug: 'organic-cane-sugar', description: 'Golden cane sugar for bakes and hot drinks.', range: 'Organic sugars', price: 149, image: sugar, position: 'center' },
  { name: 'Millet & Jaggery Laddoos', slug: 'millet-jaggery-laddoos', description: 'Round millet and jaggery sweets for teatime.', range: 'Sweets', price: 299, image: sweets, position: 'center' },
]

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })

function App({ showProducts = false, showSearch = false, showBulkCatering = false, showCart = false, showCheckout = false, showConfirmation = false, orderReference = '', productSlug = '', collectionSlug = '' }) {
  const collection = categories.find(item => item.slug === collectionSlug)
  const product = products.find(item => item.slug === productSlug)
  const parameters = new URLSearchParams(window.location.search)
  const [category, setCategory] = useState(() => showProducts && categories.some(item => item.name === parameters.get('category')) ? parameters.get('category') : '')
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState(() => showProducts ? parameters.get('q') || '' : '')
  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem('arissa-bag') || '{}')
      return Object.fromEntries(products.map(({ name }) => [name, saved?.[name]])
        .filter(([, quantity]) => Number.isSafeInteger(quantity) && quantity > 0))
    } catch {
      return {}
    }
  })
  useEffect(() => {
    try {
      sessionStorage.setItem('arissa-bag', JSON.stringify(cart))
    } catch {
      // The bag still works in memory if storage is unavailable.
    }
  }, [cart])
  const home = !(showProducts || showSearch || showBulkCatering || showCart || showCheckout || showConfirmation || orderReference || productSlug || collectionSlug)
  const homeRoot = useRef(null)
  const [overHero, setOverHero] = useState(true)

  useEffect(() => {
    if (!home) return
    const root = homeRoot.current
    const header = root?.querySelector('.store-header')
    const hero = root?.querySelector('#home-hero')
    if (!header || !hero) return

    function updateHeader() {
      setOverHero(hero.getBoundingClientRect().bottom > header.getBoundingClientRect().bottom)
    }

    const observer = new ResizeObserver(() => {
      root.style.setProperty('--home-header-height', header.offsetHeight + 'px')
      updateHeader()
    })
    observer.observe(header)
    observer.observe(hero)
    updateHeader()
    window.addEventListener('scroll', updateHeader, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', updateHeader)
    }
  }, [home])

  const miniCart = useRef(null)
  const cartCount = Object.values(cart).reduce((total, amount) => total + amount, 0)
  const cartTotal = products.reduce((total, product) => total + product.price * (cart[product.name] || 0), 0)

  function selectCategory(nextCategory = '', productName = '') {
    setCategory(nextCategory)
    setSearch('')
    setQuery(productName)
  }

  useEffect(() => {
    const current = product || collection
    if (current) document.title = current.name + ' | Arissa'
  }, [product, collection])

  function submitSearch(value) {
    const query = value.trim()
    const suffix = query ? '?' + new URLSearchParams({ q: query }) : ''
    window.location.assign(import.meta.env.BASE_URL + 'search' + suffix)
  }

  function updateCart(name, amount) {
    setCart(previous => ({ ...previous, [name]: Math.max(0, (previous[name] || 0) + amount) }))
  }

  function simulatePayment() {
    if (!cartCount) return
    const reference = 'TEST-' + crypto.randomUUID().slice(0, 8).toUpperCase()
    sessionStorage.setItem('arissa-test-receipt', JSON.stringify({ reference, cart, total: cartTotal }))
    window.location.assign(import.meta.env.BASE_URL + 'order-confirmation')
  }

  if (showConfirmation || orderReference) {
    let receipt
    const saved = readTestReceipt()
    if (saved && (!orderReference || saved.reference === orderReference)) {
      const purchased = Object.fromEntries(products.map(({ name }) => [name, saved.cart?.[name]])
        .filter(([, quantity]) => Number.isSafeInteger(quantity) && quantity > 0))
      const count = Object.values(purchased).reduce((sum, quantity) => sum + quantity, 0)
      if (count) receipt = { reference: saved.reference, cart: purchased, count, total: saved.total }
    }
    if (orderReference) return <OrderDetails receipt={receipt} reference={orderReference} products={products} formatPrice={money.format} />
    return <OrderConfirmation products={products} cart={receipt?.cart ?? cart} count={receipt?.count ?? cartCount} total={receipt?.total ?? cartTotal} reference={receipt?.reference} formatPrice={money.format} />
  }
  if (showSearch) return <Search products={products} formatPrice={money.format} />
  if (showCheckout) return <Payments products={products} cart={cart} total={cartTotal} formatPrice={money.format} onAdd={name => updateCart(name, 1)} onTestPayment={simulatePayment} />

  if ((productSlug && !product) || (collectionSlug && !collection)) return <NotFound homeHref={import.meta.env.BASE_URL} />

  return (
    <div id="top" ref={homeRoot} className={home ? (overHero ? 'home-store header-over-hero' : 'home-store') : undefined}>
      <Navbar
        fromProductDetail={Boolean(product || collection || showBulkCatering || showCart)}
        categories={categories}
        products={products}
        search={search}
        onSearchChange={setSearch}
        onSearch={submitSearch}
        onSelectCategory={selectCategory}
        cartCount={cartCount}
        formattedSubtotal={money.format(cartTotal)}
        onOpenBag={() => miniCart.current?.showModal()}
      />

      {showCart ? (
        <Cart products={products} cart={cart} count={cartCount} total={cartTotal} formatPrice={money.format} onUpdate={updateCart} />
      ) : showBulkCatering ? (
        <BulkCatering products={products} />
      ) : product ? (
        <ProductDetail
          product={product}
          products={products}
          formatPrice={money.format}
          onAddToBag={quantity => updateCart(product.name, quantity)}
          onOpenBag={() => miniCart.current?.showModal()}
        />
      ) : showProducts || collection ? (
        <Products
          key={category + ':' + query}
          collectionName={collection?.name}
          categories={categories}
          products={collection ? products.filter(item => item.range === collection.name) : products}
          category={category}
          query={query}
          cartCount={cartCount}
          formatPrice={money.format}
          onClearSearch={() => selectCategory()}
          onAddToBag={name => updateCart(name, 1)}
        />
      ) : (
        <Homeage
          categories={categories}
          products={products}
          category={category}
          query={query}
          cartCount={cartCount}
          formatPrice={money.format}
          onSelectCategory={selectCategory}
          onAddToBag={name => updateCart(name, 1)}
        />
      )}
      <MiniCart dialogRef={miniCart} products={products} cart={cart} count={cartCount} total={cartTotal} formatPrice={money.format} onUpdate={updateCart} />
    </div>
  )
}

export default App
