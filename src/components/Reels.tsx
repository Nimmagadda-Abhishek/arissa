import { useEffect, useRef } from 'react'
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

export default function Reels() {
  const clips = useRef<Array<HTMLVideoElement | null>>([])

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const visible = new Set<HTMLVideoElement>()
    function syncPlayback(clip: HTMLVideoElement) {
      if (visible.has(clip) && !motion.matches) void clip.play().catch(() => {})
      else clip.pause()
    }

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const clip = entry.target as HTMLVideoElement
        if (entry.intersectionRatio >= .5) visible.add(clip)
        else visible.delete(clip)
        syncPlayback(clip)
      }
    }, { threshold: .5 })

    function respectMotion() {
      visible.forEach(syncPlayback)
    }

    clips.current.forEach(clip => { if (clip) observer.observe(clip) })
    motion.addEventListener('change', respectMotion)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', respectMotion)
    }
  }, [])

  return (
    <section className="page-width reels-section" aria-labelledby="reels-title">
      <h2 id="reels-title">Arissa Reels</h2>
      <ul className="reels-grid">
        {reels.length ? reels.map((reel, index) => (
          <li key={reel} className="reels-card">
            <div className="reels-player">
              <iframe title={'Arissa Instagram Reel ' + (index + 1)} src={reel + 'embed/'} allow="encrypted-media; picture-in-picture; fullscreen" loading="lazy" />
            </div>
            <a className="reels-link" href={reel} target="_blank" rel="noreferrer">Open on Instagram ↗</a>
          </li>
        )) : demos.map((demo, index) => (
          <li key={demo.src} className="reels-card">
            <div className="reels-player">
              <video
                ref={element => { clips.current[index] = element }}
                aria-label={demo.title}
                src={demo.src}
                poster={demo.poster}
                muted
                playsInline
                controls
                preload="none"
                loop
              />
            </div>
            <p>{demo.title}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}