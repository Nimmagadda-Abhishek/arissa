import Navbar from './components/Navbar'
import Homeage from './pages/Homeage'
import { useRef, useState } from 'react'
import millet from './assets/arissa-millet.webp'
import paneer from './assets/arissa-paneer.webp'
import sugar from './assets/arissa-cane-sugar.webp'
import sweets from './assets/arissa-laddoos.webp'
import './App.css'

const categories = [
  { name: 'Millets', image: millet, position: 'center', alternateImage: millet, alternatePosition: '36% 70%' },
  { name: 'Plant-based paneer', image: paneer, position: 'center', alternateImage: paneer, alternatePosition: '68% 64%' },
  { name: 'Organic sugars', image: sugar, position: 'center', alternateImage: sugar, alternatePosition: '65% 72%' },
  { name: 'Sweets', image: sweets, position: 'center', alternateImage: sweets, alternatePosition: '30% 62%' },
]

const products = [
  { name: 'Organic Foxtail Millet', range: 'Millets', price: 189, image: millet, position: 'center' },
  { name: 'Plant-Based Paneer', range: 'Plant-based paneer', price: 249, image: paneer, position: 'center' },
  { name: 'Organic Cane Sugar', range: 'Organic sugars', price: 149, image: sugar, position: 'center' },
  { name: 'Millet & Jaggery Laddoos', range: 'Sweets', price: 299, image: sweets, position: 'center' },
]

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })

function App() {
  const [category, setCategory] = useState('')
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState({})
  const cartDialog = useRef(null)
  const cartCount = Object.values(cart).reduce((total, amount) => total + amount, 0)
  const cartTotal = products.reduce((total, product) => total + product.price * (cart[product.name] || 0), 0)

  function selectCategory(nextCategory = '', productName = '') {
    setCategory(nextCategory)
    setSearch('')
    setQuery(productName)
  }

  function submitSearch(value) {
    setCategory('')
    setQuery(value.trim())
    document.getElementById('collection').scrollIntoView()
  }

  function updateCart(name, amount) {
    setCart(previous => ({ ...previous, [name]: Math.max(0, (previous[name] || 0) + amount) }))
  }

  return (
    <div id="top">
      <Navbar
        categories={categories}
        products={products}
        search={search}
        onSearchChange={setSearch}
        onSearch={submitSearch}
        onSelectCategory={selectCategory}
        cartCount={cartCount}
        formattedSubtotal={money.format(cartTotal)}
        onOpenBag={() => cartDialog.current.showModal()}
      />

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

      <dialog ref={cartDialog} className="bag-dialog" aria-labelledby="bag-title">
        <div className="section-heading"><h2 id="bag-title">Your bag</h2><form method="dialog"><button className="text-button">Close</button></form></div>
        {cartCount === 0 ? <p>Your bag is empty.</p> : <>
          <ul className="bag-items">
            {products.filter(product => cart[product.name]).map(product => (
              <li key={product.name}>
                <div><strong>{product.name}</strong><br />{money.format(product.price)}</div>
                <div className="quantity">
                  <button type="button" aria-label={'Remove one ' + product.name} onClick={() => updateCart(product.name, -1)}>−</button>
                  <span>{cart[product.name]}</span>
                  <button type="button" aria-label={'Add one ' + product.name} onClick={() => updateCart(product.name, 1)}>+</button>
                </div>
              </li>
            ))}
          </ul>
          <p className="bag-total"><strong>Subtotal</strong><strong>{money.format(cartTotal)}</strong></p>
        </>}
      </dialog>
    </div>
  )
}

export default App
