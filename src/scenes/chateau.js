import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import gsap from 'gsap'

const PALETTE = {
  day:   { fog: 0xc9a96e, ground: 0x4a5d3a, exposure: 1.05 },
  night: { fog: 0x0c0e0a, ground: 0x1a1f17, exposure: 0.85 },
}

const SILHOUETTE_BASE = 0.55
const WINDOW_BASE = 1.0
const GROUND_BASE = 1.0
const FADE_END = 0.5

export function initChateau(canvas) {
  const scene = new THREE.Scene()
  scene.background = null
  scene.fog = new THREE.FogExp2(0x0c0e0a, 0.04)

  const camera = new THREE.PerspectiveCamera(
    34,
    window.innerWidth / window.innerHeight,
    0.1,
    250
  )
  const initialCamPos = new THREE.Vector3(0, 4, 18)
  const initialTarget = new THREE.Vector3(0, 1, 0)
  camera.position.copy(initialCamPos)

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setClearColor(0x000000, 0)
  renderer.shadowMap.enabled = false
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = PALETTE.night.exposure
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const controls = new OrbitControls(camera, canvas)
  controls.enableDamping = true
  controls.dampingFactor = 0.06
  controls.enablePan = false
  controls.enableZoom = false
  controls.minDistance = 10
  controls.maxDistance = 30
  controls.maxPolarAngle = Math.PI / 2.3
  controls.autoRotate = true
  controls.autoRotateSpeed = 0.25
  controls.target.copy(initialTarget)

  const chateauGroup = new THREE.Group()
  chateauGroup.scale.setScalar(0.6)
  chateauGroup.position.set(0, -2, -8)
  scene.add(chateauGroup)

  const groundMat = new THREE.MeshStandardMaterial({
    color: PALETTE.night.ground,
    roughness: 1,
    transparent: true,
    opacity: GROUND_BASE,
  })
  const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 96), groundMat)
  ground.rotation.x = -Math.PI / 2
  chateauGroup.add(ground)

  const silhouetteMat = new THREE.MeshBasicMaterial({
    color: 0xc9a96e,
    transparent: true,
    opacity: SILHOUETTE_BASE,
    fog: true,
  })

  const body = new THREE.Mesh(new THREE.BoxGeometry(7, 3.2, 3.4), silhouetteMat)
  body.position.y = 1.6
  chateauGroup.add(body)

  const tower = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 4.6, 24), silhouetteMat)
  tower.position.set(-3.5, 2.3, 0)
  chateauGroup.add(tower)

  const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1.8, 24), silhouetteMat)
  towerRoof.position.set(-3.5, 5.5, 0)
  chateauGroup.add(towerRoof)

  const mainRoof = new THREE.Mesh(new THREE.ConeGeometry(2.9, 2.2, 4), silhouetteMat)
  mainRoof.position.set(0.5, 4.3, 0)
  mainRoof.rotation.y = Math.PI / 4
  mainRoof.scale.x = 1.6
  chateauGroup.add(mainRoof)

  const edgesMat = new THREE.LineBasicMaterial({
    color: 0xe0c391,
    transparent: true,
    opacity: 0.7,
    fog: true,
  })

  const addEdges = (mesh) => {
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(mesh.geometry, 18),
      edgesMat
    )
    edges.position.copy(mesh.position)
    edges.rotation.copy(mesh.rotation)
    edges.scale.copy(mesh.scale)
    chateauGroup.add(edges)
  }
  addEdges(body)
  addEdges(tower)
  addEdges(towerRoof)
  addEdges(mainRoof)

  const windowMat = new THREE.MeshStandardMaterial({
    color: 0x1a1208,
    emissive: 0xc9a96e,
    emissiveIntensity: 1.6,
    transparent: true,
    opacity: WINDOW_BASE,
  })
  const windowGeo = new THREE.PlaneGeometry(0.3, 0.55)
  const bodyFrontZ = 1.7 + 0.005
  const windowsX = [-2.4, -0.8, 0.8, 2.4]
  windowsX.forEach((x) => {
    const w = new THREE.Mesh(windowGeo, windowMat)
    w.position.set(x, 1.55, bodyFrontZ)
    chateauGroup.add(w)
  })
  const towerWindow = new THREE.Mesh(windowGeo, windowMat)
  towerWindow.position.set(-3.5, 2.6, 1.005)
  towerWindow.scale.setScalar(0.7)
  chateauGroup.add(towerWindow)

  const ambient = new THREE.AmbientLight(0xf5efe1, 0.6)
  scene.add(ambient)

  const sun = new THREE.DirectionalLight(0xf5efe1, 0.4)
  sun.position.set(12, 16, 9)
  scene.add(sun)

  const hemi = new THREE.HemisphereLight(0x8a9a7a, 0x1a1f17, 0.25)
  scene.add(hemi)

  const state = {
    scrollAlpha: 1,
    wirePulse: 0.5,
  }

  gsap.to(state, {
    wirePulse: 0.8,
    duration: 4,
    ease: 'sine.inOut',
    yoyo: true,
    repeat: -1,
  })

  function setScrollProgress(p) {
    const t = Math.max(0, Math.min(1, p))
    state.scrollAlpha = 1 - Math.min(1, t / FADE_END)
  }

  let mode = 'night'
  function setMode(next) {
    if (!PALETTE[next]) return
    mode = next
    const p = PALETTE[next]
    scene.fog.color.setHex(p.fog)
    groundMat.color.setHex(p.ground)
    renderer.toneMappingExposure = p.exposure
  }
  setMode('night')

  function onResize() {
    const w = window.innerWidth
    const h = window.innerHeight
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
  }
  window.addEventListener('resize', onResize)

  let rafId
  function tick() {
    controls.update()
    silhouetteMat.opacity = SILHOUETTE_BASE * state.scrollAlpha
    edgesMat.opacity = state.wirePulse * state.scrollAlpha
    windowMat.opacity = WINDOW_BASE * state.scrollAlpha
    groundMat.opacity = GROUND_BASE * state.scrollAlpha
    renderer.render(scene, camera)
    rafId = requestAnimationFrame(tick)
  }
  tick()

  function resetCamera() {
    camera.position.copy(initialCamPos)
    controls.target.copy(initialTarget)
    controls.update()
  }

  function toggleAutoRotate(force) {
    controls.autoRotate = typeof force === 'boolean' ? force : !controls.autoRotate
    return controls.autoRotate
  }

  function dispose() {
    cancelAnimationFrame(rafId)
    window.removeEventListener('resize', onResize)
    controls.dispose()
    renderer.dispose()
  }

  return {
    scene,
    camera,
    renderer,
    controls,
    setMode,
    setScrollProgress,
    resetCamera,
    toggleAutoRotate,
    get mode() { return mode },
    get autoRotate() { return controls.autoRotate },
    dispose,
  }
}
