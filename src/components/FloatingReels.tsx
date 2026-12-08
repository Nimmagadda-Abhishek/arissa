import { useRef, useState } from 'react'
import millet from '../assets/arissa-millet.webp'
import paneer from '../assets/arissa-paneer.webp'
import sugar from '../assets/arissa-cane-sugar.webp'
import sweets from '../assets/arissa-laddoos.webp'
import milletClip from '../assets/demo-millet.mp4'
import paneerClip from '../assets/demo-paneer.mp4'
import sugarClip from '../assets/demo-cane-sugar.mp4'
import sweetsClip from '../assets/demo-laddoos.mp4'
const configuredUrls: string = import.meta.env.VITE_INSTAGRAM_REEL_URLS ?? ''
const reels = [...new Set(configuredUrls.split(/[\s,]+/).flatMap(value => {
  const match = /^https:\/\/(?:www\.)?instagram\.com\/reels?\/([\w-]+)\/?(?:[?#].*)?$/i.exec(value)
  return match ? ['https://www.instagram.com/reel/' + match[1] + '/'] : []
}))]

const demos = [
  { title: 'Millets', src: milletClip, poster: millet },
  { title: 'Plant-Based Paneer', src: paneerClip, poster: paneer },
  { title: 'Organic Sugars', src: sugarClip, poster: sugar },
  { title: 'Millet Laddoos', src: sweetsClip, poster: sweets },
]

export default function FloatingReels() {
  const [expanded, setExpanded] = useState(true)
  const [index, setIndex] = useState(0)
  const trigger = useRef<HTMLButtonElement>(null)
  const reel = reels[index]
  const demo = demos[index]
  const count = reels.length || demos.length
  const autoplay = !window.matchMedia('(prefers-reduced-motion: reduce)').matches

  function closePanel() {
    setExpanded(false)
    trigger.current?.focus()
  }

  return (
    <aside className="floating-reels" aria-label="Arissa Reels" onKeyDown={event => {
      if (event.key === 'Escape' && expanded) closePanel()
    }}>
      {expanded && (
        <section className="floating-reels-panel" id="floating-reels-panel" aria-labelledby="floating-reels-title">
          <header className="floating-reels-heading">
          </header>
          {reel ? (
            <iframe className="floating-reels-frame" key={reel} title={'Arissa Instagram Reel ' + (index + 1)} src={reel + 'embed/'} allow="encrypted-media; picture-in-picture; fullscreen" loading="lazy" />
          ) : (
            <video
              key={demo.src}
              className="floating-reels-video"
              aria-label={demo.title}
              src={demo.src}
              poster={demo.poster}
              autoPlay={autoplay}
              muted
              playsInline
              controls
              preload="metadata"
              onEnded={() => { if (autoplay) setIndex(current => (current + 1) % count) }}
            />
          )}
          {reel && <a className="floating-reels-link" href={reel} target="_blank" rel="noreferrer">Open on Instagram ↗</a>}
        </section>
      )}
      <button ref={trigger} className="floating-reels-trigger" type="button" aria-expanded={expanded} aria-controls={expanded ? 'floating-reels-panel' : undefined} onClick={() => setExpanded(value => !value)}>
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <path d="M17.5 6.5h.01" />
        </svg>
        Reels
      </button>
    </aside>
  )
}
