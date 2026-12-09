import { useEffect, useRef, useState } from 'react'

type Product = {
  name: string
  slug: string
  range: string
  description: string
  price: number
  image: string
  position: string
}

export default function Search({ products, formatPrice }: { products: Product[]; formatPrice: (amount: number) => string }) {
  const base = import.meta.env.BASE_URL
  const field = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState(() => new URLSearchParams(window.location.search).get('q') || '')
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const results = products.filter(product => {
    const text = [product.name, product.range, product.description].join(' ').toLowerCase()
    return terms.every(term => text.includes(term))
  })

  useEffect(() => {
    field.current?.focus()
  }, [])

  function updateQuery(value: string) {
    setQuery(value)
    const url = new URL(window.location.href)
    if (value.trim()) url.searchParams.set('q', value.trim())
    else url.searchParams.delete('q')
    window.history.replaceState(window.history.state, '', url)
  }

  return (
    <main className="store-search-page" aria-labelledby="store-search-title">
      <div className="store-search-heading">
        <a className="store-search-close" href={base} aria-label="Close search and return to home">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19" /></svg>
        </a>
        <div className="store-search-width">
          <h1 id="store-search-title"><label htmlFor="catalog-query">Search Arissa</label></h1>
          <form role="search" onSubmit={event => event.preventDefault()}>
            <input ref={field} id="catalog-query" name="q" type="search" placeholder="Try millets or paneer" autoComplete="off" value={query} onChange={event => updateQuery(event.target.value)} />
          </form>
        </div>
      </div>
      <section className="store-search-width store-search-results" aria-label="Search results">
        <p className="store-search-status" role="status">{terms.length ? results.length + (results.length === 1 ? ' result' : ' results') : 'Browse the pantry'}</p>
        {results.length ? (
          <ul className="store-search-grid">
            {results.map(product => (
              <li key={product.slug}>
                <a href={base + 'products/' + product.slug}>
                  <div className="store-search-image"><img src={product.image} alt="" style={{ objectPosition: product.position }} /></div>
                  <strong>{product.name}</strong>
                  <em>{product.range}</em>
                  <span>{formatPrice(product.price)}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <div className="store-search-empty">
            <h2>No products found</h2>
            <p>Try a product name, ingredient, or collection.</p>
            <button type="button" onClick={() => { updateQuery(''); field.current?.focus() }}>Clear search</button>
          </div>
        )}
      </section>
    </main>
  )
}
