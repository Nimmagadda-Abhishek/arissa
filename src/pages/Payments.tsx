import { useState } from 'react'

type Product = { name: string; slug: string; price: number; image: string }
type PaymentsProps = {
  products: Product[]
  cart: Record<string, number>
  total: number
  formatPrice: (amount: number) => string
  onAdd: (name: string) => void
  onTestPayment: () => void
}

function AddressFields({ section }: { section: 'shipping' | 'billing' }) {
  return (
    <div className="payment-fields">
      <label className="payment-wide">Full name<input name={section + '-name'} autoComplete={section + ' name'} /></label>
      <label className="payment-wide">Street address<textarea name={section + '-address'} autoComplete={section + ' street-address'} rows={2} /></label>
      <label>City<input name={section + '-city'} autoComplete={section + ' address-level2'} /></label>
      <label>State<input name={section + '-state'} autoComplete={section + ' address-level1'} /></label>
      <label>PIN code<input name={section + '-pin'} inputMode="numeric" autoComplete={section + ' postal-code'} /></label>
    </div>
  )
}

export default function Payments({ products, cart, total, formatPrice, onAdd, onTestPayment }: PaymentsProps) {
  const [separateBilling, setSeparateBilling] = useState(false)
  const [paymentError, setPaymentError] = useState('')
  const [processing, setProcessing] = useState(false)

  function runTestPayment() {
    if (processing) return
    setProcessing(true)
    setPaymentError('')
    try {
      onTestPayment()
    } catch {
      setProcessing(false)
      setPaymentError('Could not save the test receipt. Check that browser storage is available and try again.')
    }
  }
  const base = import.meta.env.BASE_URL
  const items = products.filter(product => cart[product.name] > 0)
  const picks = products.filter(product => !cart[product.name]).slice(0, 3)

  if (!items.length) return (
    <main className="page-width cart-page">
      <h1>Payment</h1>
      <p>Your cart is empty.</p>
      <a className="primary-button" href={base + 'products'}>Shop the pantry</a>
    </main>
  )

  return (
    <main className="payment-layout">
      <div className="payment-main">
        <a className="wordmark payment-wordmark" href={base} aria-label="Arissa home">arissa<span>.</span></a>
        <section className="payment-panel" aria-labelledby="payment-delivery-title">
          <h2 id="payment-delivery-title">Contact &amp; delivery</h2>
          <div className="payment-fields">
            <label>Email<input name="email" type="email" autoComplete="email" /></label>
            <label>Phone<input name="phone" type="tel" autoComplete="tel" /></label>
          </div>
          <AddressFields section="shipping" />
        </section>

        <section className="payment-section" aria-labelledby="payment-title">
          <h1 id="payment-title">Payment</h1>
          <p>Test mode. No payment details are needed and no money will be charged.</p>
          <div className="payment-panel payment-method">
            <strong>Simulated payment</strong>
            <span>Run a test payment to see the order confirmation.</span>
          </div>
        </section>

        <fieldset className="payment-section payment-billing">
          <legend>Billing address</legend>
          <div className="payment-panel payment-options">
            <label><input type="radio" name="billing-address" checked={!separateBilling} onChange={() => setSeparateBilling(false)} /> Same as shipping address</label>
            <label><input type="radio" name="billing-address" checked={separateBilling} onChange={() => setSeparateBilling(true)} /> Use a different billing address</label>
            {separateBilling && <AddressFields section="billing" />}
          </div>
        </fieldset>
        <div className="payment-actions">
          <a href={base + 'cart'}>← Return to cart</a>
          <button className="payment-button" type="button" disabled={processing} onClick={runTestPayment}>{processing ? 'Processing…' : 'Simulate test payment'}</button>
          {paymentError && <p role="alert">{paymentError}</p>}
        </div>
      </div>

      <aside className="payment-sidebar" aria-labelledby="payment-summary-title">
        <h2 id="payment-summary-title">Order summary</h2>
        <ul className="payment-items">
          {items.map(product => (
            <li key={product.slug}>
              <div className="payment-thumbnail">
                <img src={product.image} alt="" />
                <span aria-label={'Quantity ' + cart[product.name]}>{cart[product.name]}</span>
              </div>
              <strong>{product.name}</strong>
              <span>{formatPrice(product.price * cart[product.name])}</span>
            </li>
          ))}
        </ul>
        <dl className="payment-totals" aria-live="polite">
          <div><dt>Subtotal</dt><dd>{formatPrice(total)}</dd></div>
          <div><dt>Shipping</dt><dd>Pending</dd></div>
          <div><dt>Taxes</dt><dd>Pending</dd></div>
          <div className="payment-total"><dt>Estimated total</dt><dd><small>INR</small> {formatPrice(total)}</dd></div>
        </dl>
        {picks.length > 0 && (
          <section className="payment-picks" aria-labelledby="payment-picks-title">
            <h2 id="payment-picks-title">You might also like</h2>
            <ul className="payment-items">
              {picks.map(product => (
                <li key={product.slug}>
                  <div className="payment-thumbnail"><img src={product.image} alt="" loading="lazy" /></div>
                  <div>
                    <a href={base + 'products/' + product.slug}>{product.name}</a>
                    <p>{formatPrice(product.price)}</p>
                    <button className="payment-button" type="button" onClick={() => onAdd(product.name)} aria-label={'Add ' + product.name + ' to cart'}>Add to cart</button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </aside>
    </main>
  )
}
