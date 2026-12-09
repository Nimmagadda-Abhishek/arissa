type Product = { name: string; slug: string; image: string; range: string }
type Receipt = { reference: string; cart: Record<string, number>; count: number; total: number }
type OrderDetailsProps = {
  receipt?: Receipt
  reference: string
  products: Product[]
  formatPrice: (amount: number) => string
}

export default function OrderDetails({ receipt, reference, products, formatPrice }: OrderDetailsProps) {
  const base = import.meta.env.BASE_URL
  return (
    <div className="order-page">
      <header className="page-width order-header">
        <a className="wordmark" href={base} aria-label="Arissa home">arissa<span>.</span></a>
        <a href={base + 'profile'}>My account</a>
      </header>
      <main className="page-width order-main">
        <h1>Order details</h1>
        {receipt ? (
          <>
            <div className="order-heading">
              <p>{receipt.reference}</p>
              <span className="order-status">Test payment successful</span>
            </div>
            <div className="order-layout">
              <section className="order-card" aria-labelledby="order-items-title">
                <h2 id="order-items-title">{receipt.count} {receipt.count === 1 ? 'item' : 'items'}</h2>
                <ul className="order-items">
                  {products.filter(product => receipt.cart[product.name]).map(product => (
                    <li key={product.slug}>
                      <img src={product.image} alt="" />
                      <div>
                        <a href={base + 'products/' + product.slug}>{product.name}</a>
                        <p>{product.range} · Qty {receipt.cart[product.name]}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
              <aside className="order-card" aria-labelledby="order-summary-title">
                <h2 id="order-summary-title">Order summary</h2>
                <dl className="order-summary">
                  <div><dt>Test subtotal</dt><dd>{formatPrice(receipt.total)}</dd></div>
                  <div><dt>Amount charged</dt><dd>{formatPrice(0)}</dd></div>
                  <div><dt>Fulfilment</dt><dd>Test order</dd></div>
                </dl>
                <p>This order is a simulation. Nothing will ship.</p>
                <a href={base + '#contact'}>Contact Arissa</a>
              </aside>
            </div>
          </>
        ) : (
          <section className="order-card">
            <h2>Order unavailable</h2>
            <p>{reference} is unavailable in this browser tab.</p>
          </section>
        )}
        <a className="primary-button order-continue" href={base + 'products'}>Continue shopping</a>
      </main>
    </div>
  )
}
