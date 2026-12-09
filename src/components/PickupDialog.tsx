import { useState, type RefObject } from 'react'

type PickupLocation = {
  id: string
  name: string
  address: string
  pickupNote?: string
  latitude: number
  longitude: number
}

// Add confirmed Arissa pickup locations here.
const pickupLocations: PickupLocation[] = []

function mapUrl({ latitude, longitude }: PickupLocation) {
  const radius = .015
  const options = new URLSearchParams({
    bbox: [longitude - radius, latitude - radius, longitude + radius, latitude + radius].join(','),
    layer: 'mapnik',
    marker: [latitude, longitude].join(','),
  })
  return 'https://www.openstreetmap.org/export/embed.html?' + options
}

type PickupDialogProps = {
  dialogRef: RefObject<HTMLDialogElement | null>
  onSelect: (name: string) => void
}

export default function PickupDialog({ dialogRef, onSelect }: PickupDialogProps) {
  const [selectedId, setSelectedId] = useState('')
  const [draftId, setDraftId] = useState('')
  const [search, setSearch] = useState('')
  const [locationStatus, setLocationStatus] = useState('')
  const query = search.trim().toLowerCase()
  const results = pickupLocations.filter(location => (location.name + ' ' + location.address).toLowerCase().includes(query))
  const match = results.find(location => location.id === draftId)
  const activeLocation = match ?? results[0]

  function confirmLocation() {
    if (!match) return
    setSelectedId(match.id)
    onSelect(match.name)
    dialogRef.current?.close()
  }

  function findNearest() {
    if (!navigator.geolocation) {
      setLocationStatus('Location access is unavailable in this browser.')
      return
    }
    setLocationStatus('Finding your location…')
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      const radians = Math.PI / 180
      const distance = (store: PickupLocation) => (
        Math.sin((store.latitude - coords.latitude) * radians / 2) ** 2 +
        Math.cos(coords.latitude * radians) * Math.cos(store.latitude * radians) *
        Math.sin((store.longitude - coords.longitude) * radians / 2) ** 2
      )
      const [nearest] = [...pickupLocations].sort((a, b) => distance(a) - distance(b))
      if (!nearest || !dialogRef.current?.open) return
      setSearch('')
      setDraftId(nearest.id)
      setLocationStatus('Nearest pickup location selected. Confirm to use it.')
    }, () => setLocationStatus('Could not find your location. Try searching by name or address.'), { timeout: 10000 })
  }

  return (
    <dialog ref={dialogRef} className="pickup-dialog" aria-labelledby="pickup-title" onClose={() => {
      setDraftId(selectedId)
      setSearch('')
      setLocationStatus('')
    }}>
      <header className="pickup-header">
        <h2 id="pickup-title">Select pickup location</h2>
        <form method="dialog">
          <button className="account-close" type="submit" aria-label="Close pickup locations">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
        </form>
      </header>
      <div className="pickup-layout">
        <section className="pickup-options" aria-labelledby="pickup-results-title">
          <div className="pickup-search">
            <label htmlFor="pickup-search">Search by name or address</label>
            <input id="pickup-search" type="search" value={search} onChange={event => {
              setSearch(event.target.value)
              setLocationStatus('')
            }} placeholder="City, postcode or store" disabled={!pickupLocations.length} />
          </div>
          <h3 id="pickup-results-title">Pickup locations <span>{results.length}</span></h3>
          {results.length ? (
            <fieldset className="pickup-list" aria-label="Choose a pickup location">
              {results.map(location => (
                <article className="pickup-row" key={location.id}>
                  <h4>{location.name}</h4>
                  {location.pickupNote && <p>{location.pickupNote}</p>}
                  <p>{location.address}</p>
                  <label>
                    <input type="radio" name="pickup-location" checked={draftId === location.id} onChange={() => setDraftId(location.id)} />
                    View on map<span className="visually-hidden">{': ' + location.name}</span>
                  </label>
                </article>
              ))}
            </fieldset>
          ) : (
            <div className="pickup-empty" role="status">
              <strong>{pickupLocations.length ? 'No matching locations' : 'No pickup locations listed'}</strong>
              <p>{pickupLocations.length ? 'Try another name or address.' : 'Pickup locations will appear here when Arissa adds them.'}</p>
            </div>
          )}
          {results.length > 0 && (
            <div className="pickup-footer">
              <button className="pickup-confirm" type="button" onClick={confirmLocation} disabled={!match}>Confirm location</button>
            </div>
          )}
        </section>

        <div className="pickup-map">
          {activeLocation ? (
            <iframe title={'Map of ' + activeLocation.name} src={mapUrl(activeLocation)} loading="lazy" />
          ) : (
            <div className="pickup-map-empty">
              <svg width="38" height="38" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M16 29s9-8 9-16a9 9 0 1 0-18 0c0 8 9 16 9 16Z" /><circle cx="16" cy="13" r="3" />
              </svg>
              <span>Pickup map</span>
            </div>
          )}
          {pickupLocations.length > 0 && (
            <div className="pickup-map-tools">
              <button type="button" onClick={findNearest}>Use my location</button>
              {locationStatus && <p role="status">{locationStatus}</p>}
            </div>
          )}
        </div>
      </div>
    </dialog>
  )
}