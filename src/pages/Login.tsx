import AccountDialog from '../AccountDialog'

export default function Login({ homeHref, signup }: { homeHref: string; signup: boolean }) {
  return (
    <div className="auth-page">
      <header className="page-width auth-page-header">
        <a href={homeHref} className="wordmark" aria-label="Arissa home">arissa<span>.</span></a>
        <a href={homeHref + '#collection'}>Back to the shop</a>
      </header>
      <main className="page-width auth-page-main">
        <AccountDialog initialMode={signup ? 'signup' : 'signin'} />
      </main>
    </div>
  )
}
