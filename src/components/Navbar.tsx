import PickupDialog from './PickupDialog'
import { useEffect, useRef, useState } from 'react'
import AccountDialog from '../AccountDialog'
import millet from '../assets/arissa-millet.webp'
import paneer from '../assets/arissa-paneer.webp'

type NavbarProps = {
  categories: ReadonlyArray<{ name: string }>
  products: ReadonlyArray<{ name: string; range: string }>
  search: string
  onSearchChange: (value: string) => void
  onSearch: (value: string) => void
  onSelectCategory: (category: string, productName?: string) => void
  cartCount: number
  formattedSubtotal: string
  onOpenBag: () => void
}

export default function Navbar({
  categories,
  products,
  search,
  onSearchChange,
  onSearch,
  onSelectCategory,
  cartCount,
  formattedSubtotal,
  onOpenBag,
}: NavbarProps) {
  const accountDialog = useRef<HTMLDialogElement>(null)
  const deliveryDialog = useRef<HTMLDialogElement>(null)
  const pickupDialog = useRef<HTMLDialogElement>(null)
  const rangeMenu = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && rangeMenu.current?.open) {
        rangeMenu.current.open = false
        rangeMenu.current.querySelector('summary')?.focus()
      }
    }
    const closeOnOutsideClick = (event: MouseEvent) => {
      const menu = rangeMenu.current
      if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) menu.open = false
    }
    document.addEventListener('click', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('click', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [])

  function selectCategory(category: string, productName?: string) {
    if (rangeMenu.current) rangeMenu.current.open = false
    onSelectCategory(category, productName)
  }

  return (
    <>
      <header className="store-header">
        <div className="page-width masthead">
          <a className="wordmark" href="#top" aria-label="Arissa home">arissa<span>.</span></a>
          <form className="search" role="search" onSubmit={event => { event.preventDefault(); onSearch(search) }}>
            <input id="store-search" aria-label="Search products" type="search" placeholder="Search products" value={search} onChange={event => onSearchChange(event.target.value)} />
            <button type="submit" aria-label="Search">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="m16 16 4.5 4.5" />
              </svg>
            </button>
          </form>
          <div className="masthead-actions">
            <button className="account-button" type="button" aria-label="Account" aria-haspopup="dialog" onClick={() => accountDialog.current?.showModal()}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="8" r="3.5" />
                <path d="M5 20v-1a7 7 0 0 1 14 0v1" />
              </svg>
              <span className="action-label">Account</span>
            </button>
            <button className="bag-button" type="button" aria-label={'Bag, ' + cartCount + (cartCount === 1 ? ' item, ' : ' items, ') + formattedSubtotal} aria-haspopup="dialog" onClick={onOpenBag}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 8h14l1 12H4L5 8Z" />
                <path d="M9 9V6a3 3 0 0 1 6 0v3" />
              </svg>
              <span className="bag-count" aria-hidden="true">{cartCount}</span>
            </button>
          </div>
        </div>
        <nav className="page-width navigation" aria-label="Store">
          <div className="navigation-links">
            <details
              ref={rangeMenu}
              className="range-menu"
              onPointerEnter={event => {
                if (event.pointerType === 'mouse') event.currentTarget.open = true
              }}
              onPointerLeave={event => {
                if (event.pointerType === 'mouse' && !event.currentTarget.contains(document.activeElement)) {
                  event.currentTarget.open = false
                }
              }}
            >
              <summary>Categories</summary>
              <div className="range-menu-panel">
                <div className="mega-menu-categories">
                  {categories.map(item => (
                    <div className="mega-menu-category" key={item.name}>
                      <h2>{item.name}</h2>
                      <ul>
                        <li><a href="#collection" onClick={() => selectCategory(item.name)}>Shop all</a></li>
                        {products.filter(product => product.range === item.name).map(product => (
                          <li key={product.name}><a href="#collection" onClick={() => selectCategory(item.name, product.name)}>{product.name}</a></li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <div className="mega-menu-features">
                  <a className="mega-menu-card" href="#collection" onClick={() => selectCategory('Millets')}>
                    <img src={millet} alt="" />
                    <span className="mega-menu-card-copy">
                      <strong>Everyday millets</strong>
                      <span className="mega-menu-card-action">Shop millets <span aria-hidden="true">↗</span></span>
                    </span>
                  </a>
                  <a className="mega-menu-card" href="#collection" onClick={() => selectCategory('Plant-based paneer')}>
                    <img src={paneer} alt="" />
                    <span className="mega-menu-card-copy">
                      <strong>Plant-based paneer</strong>
                      <span className="mega-menu-card-action">Explore the range <span aria-hidden="true">↗</span></span>
                    </span>
                  </a>
                </div>
              </div>
            </details>
            <a href="#ranges">Collections</a>
            <a href="#the-pantry">About our pantry</a>
          </div>
          <div className="navigation-services" aria-label="Order options">
            <button className="service-button" type="button" aria-haspopup="dialog" id="pickup-location-trigger" onClick={() => pickupDialog.current?.showModal()}>
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 14v13h22V14M4 10l3-5h18l3 5v3a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0v-3ZM4 10h24M13 5l-2 5m8-5 2 5M10 21h5v6m4-7h4v4h-4z" />
              </svg>
              <span><small>Picking up?</small><strong>Select location</strong></span>
            </button>
            <button className="service-button" type="button" aria-haspopup="dialog" onClick={() => deliveryDialog.current?.showModal()}>
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m4 10 12-5 12 5v13l-12 5-12-5V10Zm0 0 12 5 12-5m-12 5v13M10 7.5l12 5m-2 5 4-1.6v4L20 21v-3.5Z" />
              </svg>
              <span><small>Need delivery?</small><strong>See estimates</strong></span>
            </button>
          </div>
        </nav>
      </header>
      <PickupDialog dialogRef={pickupDialog} />
      <dialog ref={deliveryDialog} className="bag-dialog" aria-labelledby="fulfilment-title">
        <div className="section-heading">
          <h2 id="fulfilment-title">Delivery estimates</h2>
          <form method="dialog"><button className="text-button">Close</button></form>
        </div>
        <p>Delivery estimates are currently unavailable.</p>
      </dialog>

      <AccountDialog dialogRef={accountDialog} />
    </>
  )
}
