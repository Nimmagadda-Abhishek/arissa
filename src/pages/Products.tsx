import { useState } from 'react'

type Product = {
  name: string
  slug: string
  description: string
  range: string
  price: number
  image: string
  position: string
}

type ProductsProps = {
  collectionName?: string
  products: ReadonlyArray<Product>
  categories: ReadonlyArray<{ name: string }>
  category: string
  query: string
  cartCount: number
  formatPrice: (price: number) => string
  onClearSearch: () => void
  onAddToBag: (name: string) => void
}

export default function Products({ products, categories, collectionName, category, query, cartCount, formatPrice, onClearSearch, onAddToBag }: ProductsProps) {
  const [types, setTypes] = useState(category ? [category] : [])
  const [sort, setSort] = useState('featured')
  const [minimum, setMinimum] = useState('')
  const [maximum, setMaximum] = useState('')
  const [comparing, setComparing] = useState(false)
  const [selected, setSelected] = useState<string[]>([])
  const min = minimum === '' ? 0 : Number(minimum)
  const max = maximum === '' ? Infinity : Number(maximum)
  const matching = products.filter(product =>
    (!types.length || types.includes(product.range)) &&
    product.price >= min && product.price <= max &&
    product.name.toLowerCase().includes(query.toLowerCase()),
  )
  if (sort === 'low') matching.sort((left, right) => left.price - right.price)
  if (sort === 'high') matching.sort((left, right) => right.price - left.price)
  if (sort === 'name') matching.sort((left, right) => left.name.localeCompare(right.name))
  const comparison = products.filter(product => selected.includes(product.name))

  function clearFilters() {
    setTypes([])
    setMinimum('')
    setMaximum('')
    onClearSearch()
  }

  return (
    <main className="page-width catalog-page" id="collection">
      <header className="catalog-heading">
        <a href={import.meta.env.BASE_URL}>Home</a>
        {collectionName && <a className="catalog-all-link" href={import.meta.env.BASE_URL + 'products'}>All products</a>}
        <h1>{collectionName || 'Shop the pantry'}</h1>
      </header>
      <div className="catalog-layout">
        <aside id="ranges" className="catalog-filters" aria-label="Product filters">
          <label className="catalog-sort" htmlFor="catalog-sort">Sort by</label>
          <select id="catalog-sort" value={sort} onChange={event => setSort(event.target.value)}>
            <option value="featured">Featured</option>
            <option value="low">Price, low to high</option>
            <option value="high">Price, high to low</option>
            <option value="name">Name, A to Z</option>
          </select>
          <label className="catalog-compare-toggle">
            Compare products
            <input type="checkbox" role="switch" checked={comparing} onChange={event => {
              setComparing(event.target.checked)
              setSelected([])
            }} />
          </label>
          <details className="catalog-filter-group" open>
            <summary>Price</summary>
            <div className="catalog-price-fields">
              <label>Min ₹<input aria-label="Minimum price in rupees" type="number" min="0" value={minimum} onChange={event => setMinimum(event.target.value)} /></label>
              <label>Max ₹<input aria-label="Maximum price in rupees" type="number" min="0" value={maximum} onChange={event => setMaximum(event.target.value)} /></label>
            </div>
            {min > max && <p>Maximum price must be at least the minimum.</p>}
          </details>
          {!collectionName && (
          <details className="catalog-filter-group" open>
            <summary>Product type</summary>
            {categories.map(item => (
              <label className="catalog-type" key={item.name}>
                <input type="checkbox" checked={types.includes(item.name)} onChange={event => {
                  const checked = event.target.checked
                  setTypes(current => checked ? [...current, item.name] : current.filter(type => type !== item.name))
                }} />
                {item.name} ({products.filter(product => product.range === item.name).length})
              </label>
            ))}
          </details>
          )}
          {(types.length > 0 || minimum || maximum || query) && <button type="button" className="text-button" onClick={clearFilters}>Clear filters</button>}
        </aside>
        <section className="catalog-results" aria-label="Products">
          <p className="catalog-count" role="status">{matching.length} {matching.length === 1 ? 'product' : 'products'}{query && <> for “{query}”</>}</p>
          {comparing && (
            <div className="catalog-comparison">
              {comparison.length < 2 ? <p>Select two or three products to compare.</p> : (
                <table>
                  <caption>Selected products</caption>
                  <thead><tr><th scope="col">Product</th><th scope="col">Type</th><th scope="col">Price</th></tr></thead>
                  <tbody>{comparison.map(product => <tr key={product.name}><th scope="row">{product.name}</th><td>{product.range}</td><td>{formatPrice(product.price)}</td></tr>)}</tbody>
                </table>
              )}
            </div>
          )}
          {matching.length ? (
            <div className="catalog-grid">
              {matching.map(product => (
                <article className="catalog-card" key={product.name}>
                  <a className="catalog-image-link" href={import.meta.env.BASE_URL + 'products/' + product.slug} aria-label={'View ' + product.name}><img src={product.image} alt="" loading="lazy" style={{ objectPosition: product.position }} /></a>
                  <div className="catalog-card-body">
                    <p className="catalog-card-price">{formatPrice(product.price)}</p>
                    <h2><a href={import.meta.env.BASE_URL + 'products/' + product.slug}>{product.name}</a></h2>
                    <p>{product.description}</p>
                    <button type="button" className="catalog-add" aria-label={'Add ' + product.name + ' to bag'} onClick={() => onAddToBag(product.name)}>Add to bag</button>
                    {comparing && (
                      <label className="catalog-type">
                        <input type="checkbox" checked={selected.includes(product.name)} disabled={selected.length >= 3 && !selected.includes(product.name)} onChange={event => {
                          const checked = event.target.checked
                          setSelected(current => checked ? [...current, product.name] : current.filter(name => name !== product.name))
                        }} />
                        Compare <span className="visually-hidden">{product.name}</span>
                      </label>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : <p>No products match these filters.</p>}
          <p className="visually-hidden" role="status">Bag contains {cartCount} {cartCount === 1 ? 'item' : 'items'}.</p>
        </section>
      </div>
    </main>
  )
}
