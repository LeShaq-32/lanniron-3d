import './styles/main.css'
import './styles/hero-video.css'
import './styles/histoire.css'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { initHeroVideo } from './sections/hero-video.js'
import { initHistoire } from './sections/histoire.js'
import { initNavTheme } from './sections/nav-theme.js'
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

// Section hero-video : vidéo qui s'étend en plein écran au scroll
const heroVideo = initHeroVideo()

// Section histoire : split layout cinéma avec sticky reveal et masque ligne par ligne
const histoire = initHistoire()

// Menu adaptatif : bascule light/dark selon la section visible
initNavTheme()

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

window.__lanniron = { lenis, heroVideo, histoire }
