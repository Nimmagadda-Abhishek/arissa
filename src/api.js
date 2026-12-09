const apiOrigin = import.meta.env.VITE_API_BASE_URL?.trim() ||
  (import.meta.env.DEV ? 'http://localhost:5000' : window.location.origin)

export async function syncBackendSession(firebaseUser, signal) {
  const token = await firebaseUser.getIdToken()
  const response = await fetch(new URL('/api/v1/auth/session', apiOrigin), {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    signal,
  })

  if (!response.ok) throw new Error('Account sync failed with status ' + response.status)
  const { user } = await response.json()
  if (user?.firebase_uid !== firebaseUser.uid) throw new Error('Unexpected account sync response')
  return user
}
