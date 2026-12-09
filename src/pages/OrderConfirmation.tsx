import pantry from '../assets/arissa-pantry-hero.webp'

type Product = { name: string; slug: string; image: string; price: number }
type ConfirmationProps = {
  products: Product[]
  cart: Record<string, number>
  count: number
  total: number
  reference?: string
  formatPrice: (amount: number) => string
}

export default function OrderConfirmation({ products, cart, count, total, reference, formatPrice }: ConfirmationProps) {
  const base = import.meta.env.BASE_URL
  const items = products.filter(product => cart[product.name] > 0)

  return (
    <div className="confirmation-page">
      <header className="page-width confirmation-header">
        <a className="wordmark" href={base} aria-label="Arissa home">arissa<span>.</span></a>
        <span>Checkout</span>
        <a href={base + '#contact'}>Help</a>
      </header>
      <main className="page-width confirmation-layout">
        <div className="confirmation-main">
          <section className="confirmation-card" aria-labelledby="confirmation-title">
            <p className="confirmation-tag">{reference ? 'Test receipt' : 'Checkout preview'}</p>
            <h1 id="confirmation-title">{reference ? 'Test payment successful' : 'Order confirmation'}</h1>
            <p>{reference ? 'The simulation is complete. No payment was taken and nothing will ship.' : 'No order has been placed or payment taken.'}</p>
            <dl className="confirmation-details">
              <div><dt>Cart subtotal</dt><dd>{formatPrice(total)}</dd></div>
              <div><dt>Order reference</dt><dd>{reference || 'Assigned after checkout'}</dd></div>
              <div><dt>Delivery</dt><dd>{reference ? 'Test order' : 'Pending'}</dd></div>
              <div><dt>Order status</dt><dd>{reference ? 'Simulated payment successful' : 'Preview'}</dd></div>
            </dl>
          </section>
          <section className="confirmation-card" aria-labelledby="confirmation-items-title">
            <h2 id="confirmation-items-title">{count} {count === 1 ? 'item' : 'items'}</h2>
            {items.length ? (
              <ul className="confirmation-items">
                {items.map(product => (
                  <li key={product.slug}>
                    <img src={product.image} alt="" />
                    <div>
                      <strong>{formatPrice(product.price * cart[product.name])}</strong>
                      <a href={base + 'products/' + product.slug}>{product.name}</a>
                      <span>Qty: {cart[product.name]}</span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p>Your cart is empty.</p>}
            <div className="confirmation-links">
              {reference && <a href={base + 'orders/' + reference}>View order details</a>}
              <a href={base + 'cart'}>View cart</a>
              <a href={base + 'profile'}>My account</a>
              <a href={base + '#contact'}>Contact us</a>
            </div>
          </section>
          <a className="primary-button confirmation-continue" href={base + 'products'}>Continue shopping</a>
        </div>
        <aside className="confirmation-aside" aria-label="More from Arissa">
          <section className="confirmation-card confirmation-help">
            <h2>Need a hand?</h2>
            <p>Get in touch with Arissa for help with products, delivery, or pickup.</p>
            <a href={base + '#contact'}>Contact Arissa</a>
          </section>
          <a className="confirmation-feature confirmation-card" href={base + 'products'}>
            <img src={pantry} alt="" width="1536" height="1024" />
            <strong>Explore the Arissa pantry</strong>
          </a>
        </aside>
      </main>
    </div>
  )
}
