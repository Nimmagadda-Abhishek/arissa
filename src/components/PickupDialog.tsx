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

export default function PickupDialog({ dialogRef }: { dialogRef: RefObject<HTMLDialogElement | null> }) {
  const [selectedId, setSelectedId] = useState('')
  const [draftId, setDraftId] = useState('')
  const activeLocation = pickupLocations.find(location => location.id === draftId) ?? pickupLocations[0]

  function confirmLocation() {
    if (!draftId) return
    setSelectedId(draftId)
    dialogRef.current?.close()
  }

  return (
    <dialog ref={dialogRef} className="pickup-dialog" aria-labelledby="pickup-title" onClose={() => setDraftId(selectedId)}>
      <div className="pickup-header">
        <h2 id="pickup-title">Select pickup location</h2>
        <form method="dialog">
          <button className="account-close" type="submit" aria-label="Close pickup locations">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
        </form>
      </div>
      <div className="pickup-layout">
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
        </div>

        <div className="pickup-options">
          <h3>Pickup locations</h3>
          {pickupLocations.length ? (
            <>
              <fieldset className="pickup-list" aria-label="Choose a pickup location">
                {pickupLocations.map(location => (
                  <div className="pickup-row" key={location.id}>
                    <label>
                      <input type="radio" name="pickup-location" checked={draftId === location.id} onChange={() => setDraftId(location.id)} />
                      <span><strong>{location.name}</strong>{location.pickupNote && <small>{location.pickupNote}</small>}</span>
                    </label>
                    <details>
                      <summary aria-label={'Address for ' + location.name}><span aria-hidden="true">+</span></summary>
                      <p>{location.address}</p>
                    </details>
                  </div>
                ))}
              </fieldset>
              <button className="pickup-confirm" type="button" onClick={confirmLocation} disabled={!draftId}>Confirm location</button>
            </>
          ) : (
            <div className="pickup-empty">
              <strong>No pickup locations listed</strong>
              <p>Pickup locations will appear here when Arissa adds them.</p>
            </div>
          )}
        </div>
      </div>
    </dialog>
  )
}
