/* =========================================================
   Section Histoire — pin de la stage pendant 4 chapitres,
   snap entre eux, mise à jour des classes is-active sur
   image / chapter / dot d'après la progression du scroll.
   ========================================================= */

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

function isMobile() {
  return window.matchMedia('(max-width: 767px)').matches
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function initHistoire() {
  const section = document.querySelector('#histoire')
  if (!section) return null

  const stage = section.querySelector('.histoire-stage')
  const chapters = section.querySelectorAll('.histoire-chapter')
  const images = section.querySelectorAll('.histoire-img')
  const dots = section.querySelectorAll('.histoire-progress-dot')
  const total = chapters.length

  if (!total) return null

  // Mobile / reduced-motion : pas de pin/snap, le CSS empile tout.
  // On rend tous les chapitres visibles sans effet de masque.
  if (isMobile() || prefersReducedMotion()) {
    chapters.forEach((ch) => ch.classList.add('is-active'))
    return { section, dispose: () => {} }
  }

  // Pas de snap : forçait des retours en arrière au chapitre 3 quand
  // l'utilisateur s'arrêtait dans la zone du ch.4 (snap zones mal
  // alignées avec les segments de chapitre). Scroll libre, transitions
  // adoucies en CSS pour compenser visuellement.
  const segmentSize = 1 / total

  const trigger = ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: '+=' + (total * 100) + '%',
    pin: '.histoire-stage',
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      const progress = self.progress

      // Chaque chapitre occupe exactement 1/total de la timeline
      // (segments 0-25%, 25-50%, 50-75%, 75-100%) → 100vh par chapitre.
      const activeIndex = Math.min(
        Math.floor(progress / segmentSize),
        total - 1
      )
      chapters.forEach((ch, i) => ch.classList.toggle('is-active', i === activeIndex))
      images.forEach((img, i) => img.classList.toggle('is-active', i === activeIndex))
      dots.forEach((d, i) => d.classList.toggle('is-active', i === activeIndex))

      // Fade out progressif sur les 10% finaux du pin (les 15% précédents
      // — de 75% à 90% — laissent au chapitre 4 son temps de lecture
      // équivalent aux 3 autres chapitres).
      if (stage) {
        const fadeStart = 0.90
        if (progress > fadeStart) {
          const fadeProgress = (progress - fadeStart) / (1 - fadeStart)
          stage.style.opacity = String(1 - fadeProgress)
        } else {
          stage.style.opacity = '1'
        }
      }
    },
  })

  return {
    section,
    trigger,
    dispose: () => trigger.kill(),
  }
}
