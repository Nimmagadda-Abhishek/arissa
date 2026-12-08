import FloatingReels from '../components/FloatingReels'
import { useEffect, useRef, useState, type KeyboardEvent, type UIEvent } from 'react'
import millet from '../assets/arissa-millet.webp'
import paneer from '../assets/arissa-paneer.webp'
import sugar from '../assets/arissa-cane-sugar.webp'
import sweets from '../assets/arissa-laddoos.webp'

type Category = { name: string; image: string; position: string; alternateImage: string; alternatePosition: string }
type Product = { name: string; range: string; price: number; image: string; position: string }

type HomeageProps = {
  categories: ReadonlyArray<Category>
  products: ReadonlyArray<Product>
  category: string
  query: string
  cartCount: number
  formatPrice: (price: number) => string
  onSelectCategory: (category?: string) => void
  onAddToBag: (name: string) => void
}

const slides = [
  { first: 'Small grains.', second: 'Good meals.', text: 'Give everyday bowls, salads, and khichdi a place for organic foxtail millet.', image: millet, alt: 'Golden millet grains in an olive ceramic bowl', category: 'Millets' },
  { first: 'Plant-based.', second: 'Pan-ready.', text: 'Try plant-based paneer in curries, skewers, and weekday stir-fries.', image: paneer, alt: 'White plant-based paneer cubes with fresh cilantro', category: 'Plant-based paneer' },
  { first: 'A little', second: 'sweetness.', text: 'Stir organic cane sugar into tea, or keep it close for a weekend bake.', image: sugar, alt: 'Golden brown cane sugar and pieces of jaggery', category: 'Organic sugars' },
  { first: 'Something', second: 'to share.', text: 'Millet and jaggery laddoos for a sweet finish or an afternoon bite.', image: sweets, alt: 'Round millet and jaggery laddoos on an olive plate', category: 'Sweets' },
]

function SpecialtiesStrip({ categories }: { categories: ReadonlyArray<Category> }) {
  const viewport = useRef<HTMLDivElement>(null)
  const firstSequence = useRef<HTMLDivElement>(null)
  const [repeats, setRepeats] = useState(1)

  useEffect(() => {
    const frame = viewport.current
    const sequence = firstSequence.current
    if (!frame || !sequence) return
    function measure() {
      const width = sequence.getBoundingClientRect().width
      if (width > 0) {
        const count = Math.max(1, Math.ceil(frame.clientWidth / width))
        setRepeats(count)
        frame.style.setProperty('--strip-duration', (count * width / 48) + 's')
      }
    }

    const observer = new ResizeObserver(measure)
    observer.observe(frame)
    observer.observe(sequence)
    measure()
    return () => observer.disconnect()
  }, [])

  return (
    <section className="specialties-strip" aria-label="Pantry collections">
      <div className="specialties-viewport" ref={viewport}>
        <ul className="specialties-list">
          {categories.map(({ name }) => <li key={name}>{name}</li>)}
        </ul>
        <div className="specialties-track" aria-hidden="true">
          {[0, 1].map(copy => (
            <div className="specialties-group" key={copy}>
              {Array.from({ length: repeats }, (_, index) => (
                <div className="specialties-sequence" key={index} ref={copy === 0 && index === 0 ? firstSequence : undefined}>
                  {categories.map(({ name }) => <span key={name}>{name}</span>)}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function Homeage({
  categories,
  products,
  category,
  query,
  cartCount,
  formatPrice,
  onSelectCategory,
  onAddToBag,
}: HomeageProps) {
  const [slideIndex, setSlideIndex] = useState(0)
  const isPlaying = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const [isHeroHovered, setIsHeroHovered] = useState(false)
  const [isHeroFocused, setIsHeroFocused] = useState(false)
  const [isHeroTouched, setIsHeroTouched] = useState(false)
  const heroTrack = useRef<HTMLDivElement>(null)
  const storefront = useRef<HTMLElement>(null)
  const rangeGrid = useRef<HTMLDivElement>(null)
  const faqDialog = useRef<HTMLDialogElement>(null)
  const contactEmail = import.meta.env.VITE_CONTACT_EMAIL?.trim()
  const newsletterUrl = import.meta.env.VITE_NEWSLETTER_FORM_URL?.trim()
  const newsletterAction = newsletterUrl?.startsWith('https://') ? newsletterUrl : undefined

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const layers = [...(storefront.current?.querySelectorAll<HTMLElement>('[data-parallax]') ?? [])]
    let frame = 0

    function update() {
      frame = 0
      const height = window.innerHeight
      const offsets = layers.map(layer => {
        const bounds = layer.getBoundingClientRect()
        const depth = Number(layer.dataset.parallax)
        const limit = Math.min(depth, bounds.height * .05)
        const progress = (bounds.top + bounds.height / 2 - height / 2) / (height / 2)
        return limit * Math.max(-1, Math.min(1, progress))
      })
      layers.forEach((layer, index) => layer.style.setProperty('--parallax-offset', offsets[index] + 'px'))
    }

    function queueUpdate() {
      if (!motion.matches && !frame) frame = window.requestAnimationFrame(update)
    }

    function syncPreference() {
      window.cancelAnimationFrame(frame)
      frame = 0
      if (motion.matches) {
        layers.forEach(layer => layer.style.removeProperty('--parallax-offset'))
      } else {
        queueUpdate()
      }
    }

    window.addEventListener('scroll', queueUpdate, { passive: true })
    window.addEventListener('resize', queueUpdate)
    motion.addEventListener('change', syncPreference)
    syncPreference()

    return () => {
      window.cancelAnimationFrame(frame)
      layers.forEach(layer => layer.style.removeProperty('--parallax-offset'))
      window.removeEventListener('scroll', queueUpdate)
      window.removeEventListener('resize', queueUpdate)
      motion.removeEventListener('change', syncPreference)
    }
  }, [category, query])

  useEffect(() => {
    const grid = rangeGrid.current
    if (!grid || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        grid.dataset.rangeRevealed = 'true'
        observer.disconnect()
      }
    }, { threshold: .18 })

    observer.observe(grid)
    return () => observer.disconnect()
  }, [])

  function goToSlide(index: number) {
    const track = heroTrack.current
    const next = Math.max(0, Math.min(index, slides.length - 1))
    track?.scrollTo({ left: track.clientWidth * next })
  }

  useEffect(() => {
    if (!isPlaying || isHeroHovered || isHeroFocused || isHeroTouched) return

    const timer = window.setTimeout(() => {
      const track = heroTrack.current
      const next = (slideIndex + 1) % slides.length
      track?.scrollTo({ left: track.clientWidth * next, behavior: next === 0 ? 'instant' : 'auto' })
    }, 6000)

    return () => window.clearTimeout(timer)
  }, [isPlaying, isHeroHovered, isHeroFocused, isHeroTouched, slideIndex])

  function syncSlide(event: UIEvent<HTMLDivElement>) {
    const track = event.currentTarget
    setSlideIndex(Math.round(track.scrollLeft / track.clientWidth))
  }

  function handleSlideKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      goToSlide(slideIndex + (event.key === 'ArrowRight' ? 1 : -1))
    }
  }
  const filtered = products.filter(product =>
    (!category || product.range === category) &&
    product.name.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <>
      <main ref={storefront}>
        <section
          className="hero"
          aria-label="Featured pantry products"
          aria-roledescription="carousel"
          onPointerEnter={event => { if (event.pointerType === 'mouse') setIsHeroHovered(true) }}
          onPointerLeave={event => { if (event.pointerType === 'mouse') setIsHeroHovered(false) }}
        >
          <div
            className="hero-track"
            ref={heroTrack}
            onScroll={syncSlide}
            onKeyDown={handleSlideKeys}
            onFocus={() => setIsHeroFocused(true)}
            onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setIsHeroFocused(false) }}
            onTouchStart={() => setIsHeroTouched(true)}
            onTouchEnd={event => setIsHeroTouched(event.touches.length > 0)}
            onTouchCancel={() => setIsHeroTouched(false)}
            tabIndex={0}
            aria-label="Scroll featured banners"
          >
            {slides.map((slide, index) => {
              const Heading = index === 0 ? 'h1' : 'h2'
              return (
                <div className="hero-banner" key={slide.category} role="group" aria-roledescription="slide" aria-label={(index + 1) + ' of ' + slides.length + ', ' + slide.category}>
                  <div className="page-width hero-layout">
                    <div className="hero-copy">
                      <p className="eyebrow">{slide.category}</p>
                      <Heading className="hero-heading">{slide.first}<br /><em>{slide.second}</em></Heading>
                      <p className="hero-description">{slide.text}</p>
                      <a className="primary-button" href="#collection" tabIndex={index === slideIndex ? 0 : -1} onClick={() => onSelectCategory(slide.category)}>Discover the range <span aria-hidden="true">↗</span></a>
                    </div>
                    <figure className="hero-visual parallax-media" data-parallax="24">
                      <img src={slide.image} alt={slide.alt} fetchPriority={index === 0 ? 'high' : 'auto'} />
                    </figure>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="page-width slide-controls" aria-label="Featured banner controls">
            <button className="slide-arrow" type="button" aria-label="Previous banner" onClick={() => goToSlide(slideIndex - 1)} disabled={slideIndex === 0}>‹</button>
            <div className="slide-pagination">
              {slides.map((item, index) => <button key={item.category} type="button" className="slide-dot" aria-label={item.category} aria-current={index === slideIndex ? 'true' : undefined} onClick={() => goToSlide(index)} />)}
            </div>
            <button className="slide-arrow" type="button" aria-label="Next banner" onClick={() => goToSlide(slideIndex + 1)} disabled={slideIndex === slides.length - 1}>›</button>
          </div>
        </section>

        <SpecialtiesStrip categories={categories} />

        <section id="ranges" className="page-width range-section" aria-labelledby="ranges-title">
          <h2 id="ranges-title">Shop by collection</h2>
          <div className="range-grid" ref={rangeGrid}>
            {categories.map(item => (
              <div className="range-tile" key={item.name}>
                <a className="range-card" href="#collection" onClick={() => onSelectCategory(item.name)}>
                  <div className="range-image parallax-media" data-parallax="13">
                    <img className="range-image-primary" src={item.image} alt="" loading="lazy" style={{ objectPosition: item.position }} />
                    <img className="range-image-alternate" src={item.alternateImage} alt="" loading="lazy" style={{ objectPosition: item.alternatePosition }} />
                  </div>
                  <span>{item.name} <span aria-hidden="true">↗</span></span>
                </a>
              </div>
            ))}
          </div>
        </section>

        <section id="collection" className="page-width collection" aria-labelledby="collection-title">
          <div className="section-heading">
            <h2 id="collection-title">{query ? 'Search results' : category || 'Shop the favourites'}</h2>
            {(category || query) && <button className="text-button" type="button" onClick={() => onSelectCategory()}>View all products</button>}
          </div>
          {filtered.length ? <div className="product-grid">
            {filtered.map(product => (
              <article key={product.name} className="product">
                <div className="product-image parallax-media" data-parallax="16">
                  <img src={product.image} alt="" loading="lazy" style={{ objectPosition: product.position }} />
                </div>
                <div className="product-info"><h3>{product.name}</h3><p>{formatPrice(product.price)}</p></div>
                <button type="button" className="product-add" aria-label={('Add ' + product.name + ' to bag')} onClick={() => onAddToBag(product.name)}>Add to bag <span aria-hidden="true">+</span></button>
              </article>
            ))}
          </div> : <p>No products found for “{query}”.</p>}
          <p className="visually-hidden" role="status">Bag contains {cartCount} {cartCount === 1 ? 'item' : 'items'}.</p>
        </section>

        <section id="the-pantry" className="tasting-note">
          <div className="tasting-background parallax-media" data-parallax="19" aria-hidden="true">
            <img src={millet} alt="" loading="lazy" />
          </div>
          <div className="page-width tasting-inner">
            <h2>Make room in the pantry.</h2>
            <p>Find everyday millets, plant-based paneer, organic sugars, and sweets in one place.</p>
          </div>
        </section>

        <section id="contact" className="page-width contact-section" aria-labelledby="contact-title">
          <p className="contact-eyebrow">Contact Arissa</p>
          <h2 id="contact-title">Let’s talk <em>pantry.</em></h2>
          <p className="contact-description">Curious about our products or looking for a place to start?</p>
          <div className="contact-actions">
            {contactEmail
              ? <a className="contact-action contact-action-primary" href={'mailto:' + contactEmail}>Email us</a>
              : <a className="contact-action contact-action-primary" href="#the-pantry">About our pantry</a>}
            <button className="contact-action" type="button" aria-haspopup="dialog" onClick={() => faqDialog.current?.showModal()}>Read the FAQ</button>
          </div>
        </section>
      </main>
      <dialog ref={faqDialog} className="contact-faq" aria-labelledby="contact-faq-title">
        <div className="section-heading">
          <h2 id="contact-faq-title">Pantry FAQ</h2>
          <form method="dialog"><button className="text-button">Close</button></form>
        </div>
        <details>
          <summary>Where can I see the product ranges?</summary>
          <p>Browse <a href="#ranges" onClick={() => faqDialog.current?.close()}>the collections</a> to find millets, plant-based paneer, organic sugars, and sweets.</p>
        </details>
        <details>
          <summary>What should I try first?</summary>
          <p>Try foxtail millet in a grain bowl or plant-based paneer in a favourite curry.</p>
        </details>
        <details>
          <summary>How do I get in touch?</summary>
          <p>{contactEmail ? <a href={'mailto:' + contactEmail}>Email Arissa</a> : 'A contact email is not listed yet.'}</p>
        </details>
      </dialog>
      <footer className="store-footer">
        <div className="page-width footer-grid">
          <div className="footer-brand">
            <a href="#top" className="wordmark" aria-label="Back to Arissa home">arissa<span>.</span></a>
            <p>Millets, plant-based staples, organic sugars, and sweets for your pantry.</p>
            {contactEmail && <a className="footer-link" href={'mailto:' + contactEmail}>Email Arissa</a>}
          </div>
          <nav className="footer-column" aria-label="Quick links">
            <h2>Quick links</h2>
            <ul>
              <li><a className="footer-link" href="#store-search">Search products</a></li>
              <li><a className="footer-link" href="#the-pantry">About our pantry</a></li>
              <li><a className="footer-link" href="#contact">Contact</a></li>
              <li><button className="footer-link" type="button" aria-haspopup="dialog" onClick={() => faqDialog.current?.showModal()}>FAQ</button></li>
            </ul>
          </nav>
          <nav className="footer-column" aria-label="Shop by collection">
            <h2>Collections</h2>
            <ul>
              {categories.map(item => (
                <li key={item.name}><a className="footer-link" href="#collection" onClick={() => onSelectCategory(item.name)}>{item.name}</a></li>
              ))}
            </ul>
          </nav>
          <div className="footer-column">
            <h2>Pickup</h2>
            <a className="footer-link" href="#pickup-location-trigger">Find pickup options</a>
          </div>
          <div className="footer-column">
            <h2>Newsletter</h2>
            <form className="footer-newsletter" action={newsletterAction} method="post">
              <label htmlFor="newsletter-email" className="visually-hidden">Newsletter email address</label>
              <input id="newsletter-email" type="email" name="email" autoComplete="email" placeholder="Enter your email" required disabled={!newsletterAction} aria-describedby={newsletterAction ? undefined : 'newsletter-status'} />
              <button type="submit" aria-label="Subscribe to the newsletter" disabled={!newsletterAction}>
                <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13" /></svg>
              </button>
            </form>
            {!newsletterAction && <p id="newsletter-status" className="footer-note">Newsletter signup is coming soon.</p>}
          </div>
        </div>
        <div className="footer-meta">
          <div className="page-width footer-meta-inner">
            <small>© {new Date().getFullYear()} Arissa</small>
            <a className="footer-link" href="#top">Back to top ↑</a>
          </div>
        </div>
      </footer>
      <FloatingReels />
    </>
  )
}
