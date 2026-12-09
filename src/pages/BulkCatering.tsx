import { useState, type FormEvent } from 'react'

export default function BulkCatering({ products }: { products: { name: string; slug: string }[] }) {
  const email = import.meta.env.VITE_CONTACT_EMAIL?.trim()
  const [draft, setDraft] = useState('')

  function prepareEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const body = [
      ['Name', form.get('name')],
      ['Email', form.get('email')],
      ['Phone', form.get('phone')],
      ['Delivery address', form.get('address')],
      ['Product', form.get('product')],
      ['Quantity (units)', form.get('quantity')],
    ].map(([label, value]) => label + ': ' + String(value ?? '').trim()).join('\n')
    setDraft(body)
    if (email) {
      window.location.href = 'mailto:' + email + '?subject=' + encodeURIComponent('Arissa bulk / catering enquiry') + '&body=' + encodeURIComponent(body)
    }
  }

  return (
    <main className="bulk-page" aria-labelledby="bulk-title">
      <div className="bulk-intro">
        <h1 id="bulk-title">Bulk &amp; Catering</h1>
        <p>Planning an event or stocking up? Tell us what you need and where it should be delivered.</p>
      </div>
      <form className="bulk-form" onSubmit={prepareEnquiry} onChange={() => setDraft('')}>
        <label className="bulk-wide">Full name<input name="name" autoComplete="name" required /></label>
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Phone<input name="phone" type="tel" autoComplete="tel" required /></label>
        <label className="bulk-wide">Delivery address
          <textarea name="address" autoComplete="street-address" rows={3} required />
        </label>
        <label>Product
          <select name="product" defaultValue="" required>
            <option value="" disabled>Select a product</option>
            {products.map(product => <option key={product.slug} value={product.name}>{product.name}</option>)}
          </select>
        </label>
        <label>Quantity (units)<input name="quantity" type="number" min="1" step="1" inputMode="numeric" required /></label>
        <button type="submit" className="primary-button">{email ? 'Open email draft' : 'Prepare enquiry'}</button>
        {draft && (
          <label className="bulk-wide">
            Enquiry draft
            <textarea readOnly value={draft} rows={8} onFocus={event => event.currentTarget.select()} />
          </label>
        )}
      </form>
    </main>
  )
}
