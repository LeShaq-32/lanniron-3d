/* =========================================================
   Hero — Image de fond + vidéo carrée centrale qui s'étend au scroll
   - Toggle son (mute/unmute)
   - ScrollTrigger pin + scrub :
       · stage 28vw → 100vw (plein écran)
       · titre empilé au centre : "Domaine" glisse vers la gauche
         (-80vw desktop / -60vw mobile), "Lanniron" vers la droite
         (+80vw / +60vw), léger scale up (1 → 1.1), fade sur les
         30% finaux. Synchronisés avec l'expansion vidéo.
       · sous-titre fade sur les 50% premiers
   - Pause vidéo hors écran
   - Respecte prefers-reduced-motion
   ========================================================= */

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export const HERO_CONTENT = {
  wordTop: 'Domaine',
  wordBottom: 'Lanniron',
  subtitle: "L'Orangerie — Lieu d'exception en Bretagne",
}

function isMobile() {
  return window.matchMedia('(max-width: 767px)').matches
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function initHeroVideo() {
  const section = document.querySelector('#hero-video')
  if (!section) return null

  const stage = section.querySelector('.hero-stage')
  const video = section.querySelector('.hero-video-el')
  const wordTop = section.querySelector('.hero-word--top')
  const wordBottom = section.querySelector('.hero-word--bottom')
  const words = section.querySelectorAll('.hero-word')
  const eyebrow = section.querySelector('.hero-eyebrow')
  const subtitle = section.querySelector('.hero-subtitle')
  const soundBtn = section.querySelector('.hero-sound-toggle')

  // --- Init vidéo : autoplay muted ---------------------------------------
  if (video) {
    video.muted = true
    const play = video.play()
    if (play && typeof play.catch === 'function') {
      play.catch(() => {
        // Autoplay refusé : on retentera au premier scroll utilisateur
        const retry = () => {
          video.play().catch(() => {})
          window.removeEventListener('scroll', retry)
        }
        window.addEventListener('scroll', retry, { once: true, passive: true })
      })
    }
  }

  // --- Toggle son --------------------------------------------------------
  if (soundBtn && video) {
    soundBtn.addEventListener('click', () => {
      video.muted = !video.muted
      soundBtn.dataset.muted = video.muted ? 'true' : 'false'
      soundBtn.setAttribute(
        'aria-label',
        video.muted ? 'Activer le son' : 'Couper le son'
      )
      if (!video.muted && video.paused) {
        video.play().catch(() => {})
      }
    })
  }

  // --- Reduced motion : on n'attache aucune ScrollTrigger ----------------
  if (prefersReducedMotion()) {
    return { section, video, dispose: () => {} }
  }

  // Le centrage et l'empilement sont gérés en CSS (flex column +
  // wrapper centré via translate). GSAP n'intervient ici que sur
  // x/scale/opacity au scroll — pas de transform statique à poser.

  // --- Animation scroll-driven : une seule timeline pour tout synchroniser
  const mobile = isMobile()
  const endOffset = mobile ? '+=80%' : '+=100%'
  const splitAmount = mobile ? 60 : 80   // amplitude du glissement horizontal en vw

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: endOffset,
      scrub: true,
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onLeave: () => { if (video && !video.paused) video.pause() },
      onEnterBack: () => { if (video && video.paused) video.play().catch(() => {}) },
    },
  })

  // Le stage devient plein écran
  if (stage) {
    tl.to(stage, {
      width: '100vw',
      height: '100vh',
      borderRadius: 0,
      boxShadow: '0 0 0 rgba(0,0,0,0)',
      ease: 'none',
    }, 0)
  }

  // Séparation horizontale des mots, synchronisée avec l'expansion :
  //   "Domaine"  → glisse vers la gauche
  //   "Lanniron" → glisse vers la droite
  if (wordTop) {
    tl.to(wordTop, { x: `-${splitAmount}vw`, ease: 'none' }, 0)
  }
  if (wordBottom) {
    tl.to(wordBottom, { x: `${splitAmount}vw`, ease: 'none' }, 0)
  }

  // Titre : léger scale up sur toute la timeline + fade sur les 30% finaux.
  // Composé avec les translations x ci-dessus (transforms cumulés par GSAP).
  if (words.length) {
    tl.to(words, { scale: 1.1, ease: 'none' }, 0)
    tl.to(words, { opacity: 0, ease: 'none', duration: 0.3 }, 0.7)
  }

  // Eyebrow + sous-titre s'estompent en parallèle sur la 1ʳᵉ moitié
  if (eyebrow) {
    tl.to(eyebrow, { opacity: 0, ease: 'none', duration: 0.5 }, 0)
  }
  if (subtitle) {
    tl.to(subtitle, { opacity: 0, ease: 'none', duration: 0.5 }, 0)
  }

  return {
    section,
    video,
    timeline: tl,
    dispose: () => {
      tl.scrollTrigger?.kill()
      tl.kill()
    },
  }
}
