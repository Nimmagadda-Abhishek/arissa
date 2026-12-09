import { useState, type RefObject } from 'react'

type Product = { name: string; slug: string; range: string; price: number; image: string; position: string }
type MiniCartProps = {
  dialogRef: RefObject<HTMLDialogElement | null>
  products: Product[]
  cart: Record<string, number>
  count: number
  total: number
  formatPrice: (amount: number) => string
  onUpdate: (name: string, amount: number) => void
}

export default function MiniCart({ dialogRef, products, cart, count, total, formatPrice, onUpdate }: MiniCartProps) {
  const base = import.meta.env.BASE_URL
  const [pickIndex, setPickIndex] = useState(0)
  const items = products.filter(product => cart[product.name] > 0)
  const picks = products.filter(product => !cart[product.name])
  const pick = picks[pickIndex % picks.length]
  const productHref = (slug: string) => base + 'products/' + slug

  return (
    <dialog ref={dialogRef} className="mini-cart" aria-labelledby="mini-cart-title" onClick={event => {
      if (event.target === event.currentTarget) event.currentTarget.close()
    }}>
      <div className="mini-cart-shell">
        <header className="mini-cart-header">
          <h2 id="mini-cart-title">Your cart</h2>
          <form method="dialog"><button className="account-close" aria-label="Close cart">×</button></form>
        </header>
        <div className="mini-cart-body">
          {items.length ? (
            <ul className="mini-cart-list">
              {items.map(product => (
                <li className="mini-cart-item" key={product.slug}>
                  <a href={productHref(product.slug)} aria-label={'View ' + product.name}>
                    <img src={product.image} alt="" style={{ objectPosition: product.position }} />
                  </a>
                  <div className="mini-cart-details">
                    <div className="mini-cart-item-top">
                      <div><a href={productHref(product.slug)}>{product.name}</a><p>{product.range}</p></div>
                      <button type="button" className="mini-cart-remove" aria-label={'Remove ' + product.name} onClick={() => onUpdate(product.name, -cart[product.name])}>
                        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7" /></svg>
                      </button>
                    </div>
                    <div className="mini-cart-item-bottom">
                      <strong>{formatPrice(product.price * cart[product.name])}</strong>
                      <div className="quantity" role="group" aria-label={'Quantity for ' + product.name}>
                        <button type="button" disabled={cart[product.name] === 1} aria-label={'Decrease quantity of ' + product.name} onClick={() => onUpdate(product.name, -1)}>−</button>
                        <span aria-live="polite">{cart[product.name]}</span>
                        <button type="button" aria-label={'Increase quantity of ' + product.name} onClick={() => onUpdate(product.name, 1)}>+</button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p>Your cart is empty.</p>}

          {pick && (
            <section className="mini-cart-picks" aria-labelledby="mini-cart-picks-title">
              <h3 id="mini-cart-picks-title">Before you go</h3>
              <div className="mini-cart-item mini-cart-pick">
                <a href={productHref(pick.slug)} aria-label={'View ' + pick.name}><img src={pick.image} alt="" style={{ objectPosition: pick.position }} /></a>
                <div className="mini-cart-details">
                  <div><a href={productHref(pick.slug)}>{pick.name}</a><p>{pick.range}</p></div>
                  <div className="mini-cart-item-bottom">
                    <strong>{formatPrice(pick.price)}</strong>
                    <button type="button" onClick={() => onUpdate(pick.name, 1)}>Add to cart</button>
                  </div>
                </div>
              </div>
              {picks.length > 1 && (
                <div className="mini-cart-dots" role="group" aria-label="Choose a recommendation">
                  {picks.map((product, index) => (
                    <button key={product.slug} type="button" aria-label={'Show ' + product.name} aria-current={product === pick ? 'true' : undefined} onClick={() => setPickIndex(index)} />
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
        <footer className="mini-cart-footer">
          <p aria-live="polite"><span>Subtotal ({count} {count === 1 ? 'item' : 'items'})</span><strong>{formatPrice(total)}</strong></p>
          {count > 0 && <a className="mini-cart-checkout" href={base + 'checkout'}>Continue to checkout</a>}
          <a href={base + (count ? 'cart' : 'products')}>{count ? 'View full cart' : 'Continue shopping'}</a>
        </footer>
      </div>
    </dialog>
  )
}
