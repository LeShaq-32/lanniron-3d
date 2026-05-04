/* =========================================================
   Menu adaptatif : observe les sections taggées data-nav-theme
   et bascule .site-header[data-current-theme] en conséquence.
   Le CSS du header utilise --nav-color/--nav-shadow basés sur
   cet attribut pour faire transitionner les liens en 0.4s.
   ========================================================= */

export function initNavTheme() {
  const header = document.querySelector('.site-header')
  if (!header) return

  const sections = document.querySelectorAll('section[data-nav-theme]')
  if (!sections.length) return

  const headerHeight = header.offsetHeight || 80

  const observer = new IntersectionObserver(
    (entries) => {
      let mostVisible = null
      let maxRatio = 0
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio > maxRatio) {
          maxRatio = entry.intersectionRatio
          mostVisible = entry.target
        }
      })
      if (mostVisible) {
        header.dataset.currentTheme = mostVisible.dataset.navTheme || 'light'
      }
    },
    {
      // Zone de détection : juste sous le header, moitié haute du viewport
      rootMargin: `-${headerHeight}px 0px -50% 0px`,
      threshold: [0, 0.1, 0.5, 1],
    }
  )

  sections.forEach((s) => observer.observe(s))

  // Init avec la première section pour éviter un flash avant le 1er callback
  if (sections[0]) {
    header.dataset.currentTheme = sections[0].dataset.navTheme || 'light'
  }
}
