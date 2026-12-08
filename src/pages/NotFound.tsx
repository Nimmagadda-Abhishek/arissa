export default function NotFound({ homeHref }: { homeHref: string }) {
  return (
    <div className="not-found-page">
      <header className="page-width not-found-header">
        <a className="wordmark" href={homeHref} aria-label="Arissa home">arissa<span>.</span></a>
        <a href={homeHref + '#contact'}>Contact Arissa</a>
      </header>
      <main className="page-width not-found-main">
        <section className="not-found-panel" aria-labelledby="not-found-title">
          <p className="not-found-code">404</p>
          <h1 id="not-found-title">Page not <em>found.</em></h1>
          <p className="not-found-description">This page may have moved or the link may be out of date.</p>
          <a className="primary-button not-found-action" href={homeHref + '#collection'}>Continue shopping <span aria-hidden="true">↗</span></a>
        </section>
        <nav className="not-found-links" aria-label="Explore Arissa">
          <a href={homeHref}>Home</a>
          <a href={homeHref + '#ranges'}>Browse collections</a>
          <a href={homeHref + '#reviews'}>Customer reviews</a>
        </nav>
      </main>
    </div>
  )
}
