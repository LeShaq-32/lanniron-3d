import './styles/main.css'
import './styles/hero-video.css'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { initChateau } from './scenes/chateau.js'
import { initHeroVideo } from './sections/hero-video.js'
import { initLanguage } from './i18n.js'

initLanguage()

gsap.registerPlugin(ScrollTrigger)

const lenis = new Lenis({
  duration: 1.4,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
})

lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((time) => lenis.raf(time * 1000))
gsap.ticker.lagSmoothing(0)

const canvas = document.querySelector('#scene')
const chateau = canvas ? initChateau(canvas) : null

// Section hero-video : vidéo qui s'étend en plein écran au scroll
const heroVideo = initHeroVideo()

const intro = gsap.timeline({
  defaults: { ease: 'power3.out', duration: 0.6 },
})

intro
  .fromTo('[data-anim="eyebrow"]',
    { y: 18, opacity: 0 },
    { y: 0, opacity: 1 })
  .fromTo('[data-anim="title"]',
    { y: 38, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.85 },
    '-=0.4')
  .fromTo('[data-anim="subtitle"]',
    { y: 18, opacity: 0 },
    { y: 0, opacity: 1 },
    '-=0.55')
  .fromTo('[data-anim="stats"] .stat',
    { y: 14, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.55, stagger: 0.08 },
    '-=0.45')
  .fromTo('[data-anim="cta"] .btn',
    { y: 14, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.55, stagger: 0.08 },
    '-=0.4')
  .fromTo('[data-anim="hint"]',
    { y: 12, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.55 },
    '-=0.3')
  .add(() => {
    gsap.to('[data-anim="hint"]', {
      y: 10,
      duration: 1.6,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
    })
  })

gsap.to('.hero-backdrop', {
  yPercent: -8,
  scale: 1.04,
  ease: 'none',
  scrollTrigger: {
    trigger: '#hero',
    start: 'top top',
    end: 'bottom top',
    scrub: true,
  },
})

gsap.to('[data-anim="title"]', {
  yPercent: -35,
  ease: 'none',
  scrollTrigger: {
    trigger: '#hero',
    start: 'top top',
    end: 'bottom top',
    scrub: true,
  },
})

gsap.to('[data-anim="subtitle"]', {
  yPercent: -20,
  ease: 'none',
  scrollTrigger: {
    trigger: '#hero',
    start: 'top top',
    end: 'bottom top',
    scrub: true,
  },
})

if (chateau) {
  ScrollTrigger.create({
    trigger: '#hero',
    start: 'top top',
    end: 'bottom top',
    scrub: 1,
    onUpdate: (self) => chateau.setScrollProgress(self.progress),
  })
}

gsap.fromTo('.histoire-watermark',
  { opacity: 0 },
  {
    opacity: 0.06,
    duration: 1.6,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '#histoire',
      start: 'top 75%',
      once: true,
    },
  })

gsap.fromTo('#histoire [data-reveal]',
  { y: 30, opacity: 0 },
  {
    y: 0,
    opacity: 1,
    duration: 0.85,
    ease: 'power3.out',
    stagger: 0.1,
    scrollTrigger: {
      trigger: '#histoire',
      start: 'top 75%',
      once: true,
    },
  })

gsap.to('.histoire-image', {
  yPercent: -15,
  ease: 'none',
  scrollTrigger: {
    trigger: '#histoire',
    start: 'top bottom',
    end: 'bottom top',
    scrub: true,
  },
})

gsap.fromTo('#experiences .experiences-header [data-reveal]',
  { y: 30, opacity: 0 },
  {
    y: 0,
    opacity: 1,
    duration: 0.8,
    ease: 'power3.out',
    stagger: 0.1,
    scrollTrigger: {
      trigger: '#experiences',
      start: 'top 80%',
      once: true,
    },
  })

gsap.fromTo('#experiences [data-card]',
  { y: 40, opacity: 0 },
  {
    y: 0,
    opacity: 1,
    duration: 0.7,
    ease: 'power3.out',
    stagger: 0.08,
    scrollTrigger: {
      trigger: '.experiences-grid',
      start: 'top 80%',
      once: true,
    },
  })

const galleryTrack = document.querySelector('.gallery-track')
if (galleryTrack) {
  const originals = [...galleryTrack.children]
  originals.forEach((item) => {
    const clone = item.cloneNode(true)
    clone.setAttribute('aria-hidden', 'true')
    galleryTrack.appendChild(clone)
  })
}

gsap.fromTo('#galerie .gallery-header [data-reveal]',
  { y: 60, opacity: 0 },
  {
    y: 0,
    opacity: 1,
    duration: 0.9,
    ease: 'power3.out',
    stagger: 0.15,
    scrollTrigger: {
      trigger: '#galerie',
      start: 'top 75%',
      once: true,
    },
  })

gsap.fromTo('#contact [data-reveal]',
  { y: 30, opacity: 0 },
  {
    y: 0,
    opacity: 1,
    duration: 0.85,
    ease: 'power3.out',
    stagger: 0.1,
    scrollTrigger: {
      trigger: '#contact',
      start: 'top 80%',
      once: true,
    },
  })

if (chateau) {
  const btnRotate = document.querySelector('[data-ui="rotate"]')
  const btnDay = document.querySelector('[data-ui="day"]')
  const btnNight = document.querySelector('[data-ui="night"]')
  const btnReset = document.querySelector('[data-ui="reset"]')

  function syncModeButtons() {
    btnDay?.classList.toggle('is-active', chateau.mode === 'day')
    btnNight?.classList.toggle('is-active', chateau.mode === 'night')
  }

  btnRotate?.addEventListener('click', () => {
    const on = chateau.toggleAutoRotate()
    btnRotate.classList.toggle('is-active', on)
  })
  btnDay?.addEventListener('click', () => {
    chateau.setMode('day')
    syncModeButtons()
  })
  btnNight?.addEventListener('click', () => {
    chateau.setMode('night')
    syncModeButtons()
  })
  btnReset?.addEventListener('click', () => {
    chateau.resetCamera()
  })

  syncModeButtons()
  btnRotate?.classList.toggle('is-active', chateau.autoRotate)
}

window.__lanniron = { lenis, chateau, heroVideo }
