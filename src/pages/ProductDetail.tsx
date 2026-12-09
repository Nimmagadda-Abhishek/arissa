import { useEffect, useRef, useState } from 'react'

type DetailProduct = { slug: string; name: string; description: string; range: string; price: number; image: string; position: string }

type ProductDetailProps = {
  product: DetailProduct
  products: ReadonlyArray<DetailProduct>
  formatPrice: (price: number) => string
  onAddToBag: (quantity: number) => void
  onOpenBag: () => void
}

const views = [
  { label: 'Full product photo', position: 'center', scale: 1 },
  { label: 'Close-up', position: '55% 45%', scale: 1.35 },
  { label: 'Texture detail', position: '37% 67%', scale: 1.75 },
]

export default function ProductDetail({ product, products, formatPrice, onAddToBag, onOpenBag }: ProductDetailProps) {
  const [viewIndex, setViewIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [sticky, setSticky] = useState(false)
  const [added, setAdded] = useState('')
  const actions = useRef<HTMLDivElement>(null)
  const view = views[viewIndex]
  const base = import.meta.env.BASE_URL
  const related = products
    .filter(item => item.slug !== product.slug)
    .sort((left, right) => Number(right.range === product.range) - Number(left.range === product.range))
    .slice(0, 3)

  useEffect(() => {
    function updateSticky() {
      setSticky((actions.current?.getBoundingClientRect().bottom ?? Infinity) <= 0)
    }
    window.addEventListener('scroll', updateSticky, { passive: true })
    window.addEventListener('resize', updateSticky)
    updateSticky()
    return () => {
      window.removeEventListener('scroll', updateSticky)
      window.removeEventListener('resize', updateSticky)
    }
  }, [])

  function addToBag() {
    onAddToBag(quantity)
    setAdded(quantity + (quantity === 1 ? ' item added to your bag.' : ' items added to your bag.'))
  }

  return (
    <main className="page-width product-detail" id="collection">
      <div className="product-detail-layout">
        <section className="detail-gallery" aria-label="Product images">
          <div className="detail-thumbs">
            {views.map((item, index) => (
              <button key={item.label} type="button" aria-label={item.label} aria-pressed={viewIndex === index} onClick={() => setViewIndex(index)}>
                <img src={product.image} alt="" style={{ objectPosition: item.position, transform: 'scale(' + item.scale + ')' }} />
              </button>
            ))}
          </div>
          <figure className="detail-image">
            <img src={product.image} alt={product.name + ' — ' + view.label} style={{ objectPosition: view.position, transform: 'scale(' + view.scale + ')' }} />
          </figure>
        </section>

        <section className="detail-info" aria-labelledby="detail-title">
          <nav className="detail-breadcrumb" aria-label="Breadcrumb">
            <a href={base}>Home</a><span aria-hidden="true">/</span><a href={base + 'products'}>Products</a><span aria-hidden="true">/</span><span aria-current="page">{product.name}</span>
          </nav>
          <p className="eyebrow">{product.range}</p>
          <h1 id="detail-title">{product.name}</h1>
          <a className="detail-review-link" href="#product-reviews">Customer reviews ↓</a>
          <p className="detail-price">{formatPrice(product.price)}</p>

          <label className="detail-quantity">
            Quantity
            <span>
              <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity(current => current - 1)}>−</button>
              <output aria-label="Selected quantity">{quantity}</output>
              <button type="button" aria-label="Increase quantity" disabled={quantity >= 99} onClick={() => setQuantity(current => current + 1)}>+</button>
            </span>
          </label>
          <div ref={actions} className="detail-actions">
            <button type="button" className="primary-button" onClick={addToBag}>Add to bag</button>
            <button type="button" className="detail-secondary" onClick={onOpenBag}>View bag</button>
          </div>
          <p className="detail-added" role="status">{added}</p>
          <p className="detail-description">{product.description}</p>
          <details className="detail-disclosure">
            <summary>Shipping & pickup</summary>
            <p>Use the delivery or pickup controls in the header to check your options.</p>
          </details>
          <details className="detail-disclosure">
            <summary>Returns & refunds</summary>
            <p><a href={base + '#contact'}>Contact Arissa</a> for help with a return or refund.</p>
          </details>
        </section>
      </div>

      <section className="detail-reviews" id="product-reviews" aria-labelledby="product-reviews-title">
        <h2 id="product-reviews-title">Customer reviews</h2>
        <p>No customer reviews have been published for this product yet.</p>
      </section>
      {related.length > 0 && (
        <section className="detail-recommendations" aria-labelledby="detail-recommendations-title">
          <h2 id="detail-recommendations-title">Recommended products</h2>
          <div className="catalog-grid">
            {related.map(item => (
              <a key={item.slug} className="catalog-card detail-recommendation-card" href={base + 'products/' + item.slug}>
                <div className="catalog-image-link">
                  <img src={item.image} alt="" loading="lazy" style={{ objectPosition: item.position }} />
                </div>
                <div className="catalog-card-body">
                  <p className="catalog-card-price">{formatPrice(item.price)}</p>
                  <h3>{item.name}</h3>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}
      <a className="detail-back" id="ranges" href={base + 'products'}>Browse all products ↗</a>

      {sticky && (
        <div className="detail-sticky">
          <img src={product.image} alt="" />
          <span><strong>{product.name}</strong><small>{formatPrice(product.price)}</small></span>
          <button type="button" className="primary-button" onClick={addToBag}>Add to bag</button>
          <span className="visually-hidden" aria-live="polite">{added}</span>
        </div>
      )}
    </main>
  )
}
