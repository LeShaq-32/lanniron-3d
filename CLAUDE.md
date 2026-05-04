# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Site vitrine 3D immersif (spec work) pour **L'Orangerie de Lanniron** — domaine du XVIIᵉ siècle à Quimper. Objectif commercial : démarcher Lanniron et d'autres domaines bretons premium. Le ton visuel doit évoquer **Aman / Soho House / Hermès / Bugatti**, jamais le camping populaire. Site officiel actuel : https://lanniron.com.

## Commands

- `npm run dev` — start Vite dev server with HMR
- `npm run build` — production build to `dist/`
- `npm run preview` — serve the built `dist/` locally

No test runner, linter, or formatter is configured.

## Architecture

Vanilla JavaScript SPA, Vite (ESM, `"type": "module"`). Entry chain : `index.html` → `src/main.js` → modules.

```
src/
├── main.js              # entry — init Lenis (smooth scroll) + scène 3D
├── scenes/
│   └── chateau.js       # Three.js : renderer, OrbitControls, lumières, ombres,
│                        #   FogExp2, mode jour/nuit (setMode('day'|'night'))
├── sections/            # un fichier par section, init* exporté (stubs pour l'instant)
│   ├── hero.js
│   ├── histoire.js
│   ├── experiences.js
│   ├── galerie.js
│   └── contact.js
└── styles/
    └── main.css         # variables palette, grain SVG, vignette, typo, .reveal
```

Le `<canvas id="scene">` est un backdrop fixe (`position: fixed; pointer-events: none`) — il ne doit JAMAIS bloquer le scroll Lenis. Pour rendre la scène cliquable plus tard (ex : visite immersive), passer la canvas en `pointer-events: auto` localement et activer `controls.enableZoom`.

`initChateau(canvas)` retourne `{ scene, camera, renderer, controls, setMode, mode, dispose }`. Préserver cette API quand on remplacera le placeholder par un modèle GLTF du château.

Static files in `public/` (e.g. `favicon.svg`, `icons.svg`) servis depuis la racine — les référencer en `/icons.svg`, pas via import. Assets importés (textures, GLTF) dans `src/assets/` pour le hashing Vite.

## Design system

- **Palette** : `--bg #0c0e0a` · `--cream #f5efe1` · `--gold #c9a96e` · `--green-deep #2d4a2b`
- **Typo** : Playfair Display (display, italique pour accents) + Cormorant Garamond (corps), via Google Fonts dans `index.html`
- **Effets globaux** : grain SVG (`.grain`, `mix-blend-mode: overlay`), vignette radiale (`.vignette`), classe `.reveal` → `.is-visible` pour le scroll-reveal (l'observer reste à brancher quand les sections seront développées)

## Conventions

- Respond in **French** by default (per parent `~/CLAUDE.md`).
- Pas de point-virgule en JS — cohérent avec `src/main.js`, `src/scenes/chateau.js`.
- GSAP est installé mais pas encore importé. À utiliser pour les timelines de scroll et les transitions de section.
