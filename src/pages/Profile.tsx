import { readTestReceipt } from '../testReceipt'
import { onAuthStateChanged, signOut, type User } from 'firebase/auth'
import { useEffect, useState } from 'react'
import { auth } from '../firebase'

const sections = ['Account overview', 'My details', 'My orders', 'Address book', 'Payment methods'] as const
type Section = typeof sections[number]

export default function Profile() {
  const base = import.meta.env.BASE_URL
  const [user, setUser] = useState<User | null | undefined>(auth ? undefined : null)
  const [section, setSection] = useState<Section>('Account overview')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (auth) return onAuthStateChanged(auth, setUser)
  }, [])

  async function leaveAccount() {
    if (!auth || busy) return
    setBusy(true)
    setError('')
    try {
      await signOut(auth)
      window.location.assign(base)
    } catch {
      setError('Could not sign out. Please try again.')
      setBusy(false)
    }
  }

  const latestOrder = user && readTestReceipt()
  const name = user?.displayName?.trim() || 'Arissa customer'
  const initials = name.split(/\s+/).slice(0, 2).map(word => word[0]).join('')

  return (
    <div className="profile-page">
      <header className="page-width profile-header">
        <a className="wordmark" href={base} aria-label="Arissa home">arissa<span>.</span></a>
        <h1>My account</h1>
        <a href={base + 'products'}>Continue shopping</a>
      </header>
      <main className="page-width profile-layout">
        {user ? (
          <>
            <aside className="profile-sidebar">
              <div className="profile-greeting">
                <span className="profile-avatar" aria-hidden="true">{initials}</span>
                <div>Hi,<strong>{name}</strong></div>
              </div>
              <nav className="profile-links" aria-label="Account sections">
                {sections.map(item => (
                  <button key={item} type="button" aria-current={item === section ? 'true' : undefined} onClick={() => setSection(item)}>{item}</button>
                ))}
              </nav>
              <div className="profile-links">
                <a href={base + '#contact'}>Help &amp; contact</a>
                <button type="button" disabled={busy} onClick={() => void leaveAccount()}>Sign out</button>
                {error && <p className="profile-message" role="alert">{error}</p>}
              </div>
            </aside>
            <section className="profile-panel" aria-labelledby="profile-section-title">
              <h2 id="profile-section-title" aria-live="polite">{section}</h2>
              {(section === 'Account overview' || section === 'My details') && (
                <dl className="profile-info">
                  <div><dt>Name</dt><dd>{name}</dd></div>
                  <div><dt>Email</dt><dd>{user.email || 'Unavailable'}</dd></div>
                  <div><dt>Email verification</dt><dd>{user.emailVerified ? 'Verified' : 'Pending'}</dd></div>
                </dl>
              )}
              {section === 'My orders' && (
                latestOrder ? <a href={base + 'orders/' + latestOrder.reference}>View test order {latestOrder.reference}</a>
                  : <p>No test order is available in this browser tab.</p>
              )}
              {section === 'Address book' && <p>Saved addresses are currently unavailable.</p>}
              {section === 'Payment methods' && (
                <>
                  <button className="profile-payment-button" type="button" disabled>Add new payment method</button>
                  <p>Saved payment methods will be available when online payments are connected.</p>
                </>
              )}
            </section>
          </>
        ) : (
          <section className="profile-panel profile-guest" aria-labelledby="profile-guest-title">
            <h2 id="profile-guest-title">Your profile</h2>
            {user === undefined ? <p role="status">Loading your account…</p> : (
              auth ? <a className="primary-button" href={base + 'login'}>Sign in to view your profile</a>
                : <p>Account access is unavailable.</p>
            )}
          </section>
        )}
      </main>
    </div>
  )
}
