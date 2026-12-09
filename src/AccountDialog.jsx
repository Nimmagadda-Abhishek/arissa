import { useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth'
import { auth } from './firebase'
import { syncBackendSession } from './api'

const messages = {
  'auth/invalid-credential': 'The email or password is incorrect.',
  'auth/wrong-password': 'The email or password is incorrect.',
  'auth/user-not-found': 'The email or password is incorrect.',
  'auth/email-already-in-use': 'An account already uses this email. Try signing in.',
  'auth/weak-password': 'Choose a stronger password and try again.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/popup-blocked': 'Allow pop-ups for this site, then try Google sign-in again.',
  'auth/popup-closed-by-user': 'Google sign-in was closed. You can try again.',
  'auth/account-exists-with-different-credential': 'Use the sign-in method you originally chose for this email.',
  'auth/network-request-failed': 'Check your internet connection and try again.',
  'auth/too-many-requests': 'Too many attempts. Wait a moment and try again.',
  'auth/operation-not-allowed': 'This sign-in method is unavailable.',
  'auth/unauthorized-domain': 'Google sign-in is unavailable on this site address.',
}

export default function AccountDialog({ dialogRef, initialMode = 'signin', onCustomerNameChange }) {
  const [mode, setMode] = useState(initialMode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(!auth)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [syncAttempt, setSyncAttempt] = useState(0)
  const [session, setSession] = useState(null)

  useEffect(() => {
    if (!auth) return
    return onAuthStateChanged(auth, current => {
      setUser(current)
      setReady(true)
    }, () => {
      setReady(true)
      setError('Your account session could not be loaded. Please try again.')
    })
  }, [])

  useEffect(() => {
    if (!user) return
    const controller = new AbortController()

    syncBackendSession(user, controller.signal).then(profile => {
      if (!controller.signal.aborted) setSession({ user, attempt: syncAttempt, profile })
    }).catch(() => {
      if (!controller.signal.aborted) setSession({ user, attempt: syncAttempt, failed: true })
    })

    return () => controller.abort()
  }, [user, syncAttempt])

  function switchMode(nextMode) {
    setMode(nextMode)
    setPassword('')
    setError('')
    setNotice('')
  }

  async function runAction(action) {
    if (!auth || busy) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await action()
      setPassword('')
    } catch (failure) {
      if (mode === 'reset' && failure.code === 'auth/user-not-found') {
        setNotice('If this email has an account, a reset link is on its way.')
      } else {
        setError(messages[failure.code] || 'Something went wrong. Please try again.')
      }
    } finally {
      setBusy(false)
    }
  }

  function submitEmail(event) {
    event.preventDefault()
    const address = email.trim()
    void runAction(async () => {
      if (mode === 'reset') {
        await sendPasswordResetEmail(auth, address)
        setNotice('If this email has an account, a reset link is on its way.')
      } else if (mode === 'signup') {
        await createUserWithEmailAndPassword(auth, address, password)
      } else {
        await signInWithEmailAndPassword(auth, address, password)
      }
    })
  }

  const currentSession = session?.user === user && session.attempt === syncAttempt ? session : null
  const profile = currentSession?.profile
  const customerName = user ? profile?.display_name?.trim() || user.displayName?.trim() || 'My account' : ''

  useEffect(() => {
    onCustomerNameChange?.(customerName)
  }, [customerName, onCustomerNameChange])
  const disabled = !auth || busy || !ready
  const heading = user ? 'Your account' : { signin: 'Welcome back', signup: 'Create your account', reset: 'Reset your password' }[mode]
  const description = {
    signin: 'Sign in to your Arissa account.',
    signup: 'Join Arissa with Google or your email address.',
    reset: 'Enter your email to request a reset link.',
  }[mode]

  const Container = dialogRef ? 'dialog' : 'section'

  return (
    <Container ref={dialogRef} className={dialogRef ? 'account-dialog' : 'auth-page-card'} aria-labelledby="account-title" onClose={dialogRef ? () => switchMode(initialMode) : undefined}>
      <div className="account-dialog-top">
        <div>
          <h2 id="account-title">{heading}</h2>
          {!user && <p>{description}</p>}
        </div>
        {dialogRef && <form method="dialog">
          <button className="account-close" aria-label="Close account panel">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
        </form>}
      </div>

      {!ready && <p role="status">Loading your account…</p>}
      {!auth && <p className="account-note" role="status">Account access is unavailable until Firebase is connected.</p>}
      {user ? (
        <div className="account-profile">
          <div>
            <strong>{profile?.display_name || user.displayName || 'Arissa customer'}</strong>
            <p>{profile?.email || user.email}</p>
          </div>
          {!currentSession && <p className="account-note" role="status">Syncing your account…</p>}
          {currentSession?.failed && (
            <div>
              <p className="account-note account-error" role="alert">You’re signed in, but Arissa couldn’t sync your account.</p>
              <button type="button" className="account-text-button" disabled={busy} onClick={() => setSyncAttempt(attempt => attempt + 1)}>Retry account sync</button>
            </div>
          )}
          <a className="primary-button" href={import.meta.env.BASE_URL + 'profile'}>View profile</a>
          <button type="button" className="account-submit" disabled={disabled} onClick={() => void runAction(() => signOut(auth))}>Sign out</button>
        </div>
      ) : (
        <>
          {mode !== 'reset' && <>
            <button type="button" className="account-google" disabled={disabled} onClick={() => void runAction(() => signInWithPopup(auth, new GoogleAuthProvider()))}>
              <span aria-hidden="true">G</span> Continue with Google
            </button>
            <div className="account-divider"><span>or use email</span></div>
          </>}
          <form className="account-form" onSubmit={submitEmail}>
            <label htmlFor="account-email">Email address</label>
            <input id="account-email" type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required />
            {mode !== 'reset' && <>
              <div className="account-password-label">
                <label htmlFor="account-password">Password</label>
                {mode === 'signin' && <button type="button" className="account-text-button" disabled={busy} onClick={() => switchMode('reset')}>Forgot password?</button>}
              </div>
              <input id="account-password" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={mode === 'signup' ? 6 : undefined} value={password} onChange={event => setPassword(event.target.value)} required />
            </>}
            <button type="submit" className="account-submit" disabled={disabled}>
              {busy ? 'Please wait…' : { signin: 'Sign in', signup: 'Create account', reset: 'Send reset link' }[mode]}
            </button>
          </form>

          <div className="account-switch">
            {mode === 'signin' && <span>New to Arissa?</span>}
            {mode === 'signup' && <span>Already have an account?</span>}
            <button type="button" className="account-text-button" disabled={busy} onClick={() => switchMode(mode === 'signin' ? 'signup' : 'signin')}>
              {mode === 'signin' ? 'Create an account' : 'Back to sign in'}
            </button>
          </div>
        </>
      )}
      {error && <p className="account-note account-error" role="alert">{error}</p>}
      {notice && <p className="account-note" role="status">{notice}</p>}
    </Container>
  )
}
