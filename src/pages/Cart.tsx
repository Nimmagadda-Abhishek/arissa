type Product = {
  name: string
  slug: string
  range: string
  price: number
  image: string
  position: string
}

type CartProps = {
  products: Product[]
  cart: Record<string, number>
  count: number
  total: number
  formatPrice: (amount: number) => string
  onUpdate: (name: string, amount: number) => void
}

export default function Cart({ products, cart, count, total, formatPrice, onUpdate }: CartProps) {
  const base = import.meta.env.BASE_URL
  const items = products.filter(product => cart[product.name] > 0)
  const picks = products.filter(product => !cart[product.name])
  const itemLabel = count === 1 ? '1 item' : count + ' items'

  return (
    <main className="page-width cart-page" aria-labelledby="cart-title">
      <h1 id="cart-title">Your cart</h1>
      {items.length ? (
        <div className="cart-layout">
          <div>
            <p className="cart-count" aria-live="polite">{itemLabel} · <strong>{formatPrice(total)}</strong></p>
            <ul className="cart-lines">
              {items.map(product => {
                const quantity = cart[product.name]
                const productHref = base + 'products/' + product.slug
                return (
                  <li className="cart-line" key={product.slug}>
                    <a href={productHref} aria-label={'View ' + product.name}>
                      <img src={product.image} alt="" style={{ objectPosition: product.position }} />
                    </a>
                    <div className="cart-line-details">
                      <div className="cart-line-heading">
                        <div>
                          <h2><a href={productHref}>{product.name}</a></h2>
                          <p>{product.range}</p>
                        </div>
                        <strong>{formatPrice(product.price * quantity)}</strong>
                        <button className="cart-remove" type="button" aria-label={'Remove ' + product.name} onClick={() => onUpdate(product.name, -quantity)}>×</button>
                      </div>
                      <div className="quantity" role="group" aria-label={'Quantity for ' + product.name}>
                        <button type="button" disabled={quantity === 1} aria-label={'Decrease quantity of ' + product.name} onClick={() => onUpdate(product.name, -1)}>−</button>
                        <span aria-live="polite">{quantity}</span>
                        <button type="button" aria-label={'Increase quantity of ' + product.name} onClick={() => onUpdate(product.name, 1)}>+</button>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
            <a className="cart-continue" href={base + 'products'}>Continue shopping</a>
          </div>
          <aside className="cart-sidebar" aria-label="Order details">
            <a className="cart-checkout" href={base + 'checkout'}>Checkout</a>
            <section className="cart-summary" aria-labelledby="cart-summary-title">
              <h2 id="cart-summary-title">Order summary</h2>
              <dl>
                <div><dt>Subtotal ({itemLabel})</dt><dd>{formatPrice(total)}</dd></div>
                <div><dt>Delivery</dt><dd>Pending address</dd></div>
                <div className="cart-summary-total"><dt>Estimated total</dt><dd>{formatPrice(total)}</dd></div>
              </dl>
            </section>
            <a className="cart-help" href={base + '#contact'}>Help &amp; contact</a>
          </aside>
        </div>
      ) : (
        <div className="cart-empty">
          <p>Your cart is empty.</p>
          <a className="primary-button" href={base + 'products'}>Shop the pantry</a>
        </div>
      )}
      {picks.length > 0 && (
        <section className="cart-picks" aria-labelledby="cart-picks-title">
          <h2 id="cart-picks-title">Top picks for you</h2>
          <ul>
            {picks.map(product => (
              <li key={product.slug}>
                <a href={base + 'products/' + product.slug}>
                  <img src={product.image} alt="" loading="lazy" style={{ objectPosition: product.position }} />
                  <strong>{product.name}</strong><span>{formatPrice(product.price)}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}
