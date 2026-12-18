import { useEffect, useRef } from 'react'

/**
 * A quiet three.js layer behind the hero: a slowly turning lattice of nodes and
 * links, the shape of a service graph rather than decoration. It loads after the
 * page is interactive, stays off small screens and for reduced-motion visitors,
 * and pauses whenever it is off screen.
 */
export default function HeroScene() {
  const holderRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const holder = holderRef.current
    if (!holder) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (window.innerWidth < 900) return

    // three.js is a 165 kB chunk: never fetch it on a slow or metered connection.
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    if (connection && connection.saveData) return
    const kind = connection && connection.effectiveType ? connection.effectiveType : ''
    if (kind.indexOf('2g') >= 0 || kind.indexOf('3g') >= 0) return

    let disposed = false
    let cleanup = () => {}

    const start = async () => {
      const THREE = await import('three')
      if (disposed || !holder) return

      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6))
      renderer.setClearColor(0x000000, 0)
      holder.appendChild(renderer.domElement)

      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100)
      camera.position.set(0, 0, 15)

      const accent = new THREE.Color('#b4441c')

      // Nodes on a soft lattice, then links between near neighbours.
      const nodes: InstanceType<typeof THREE.Vector3>[] = []
      const span = 9
      const step = 2.25
      for (let x = -span; x <= span; x += step) {
        for (let y = -span * 0.62; y <= span * 0.62; y += step) {
          for (let z = -2.4; z <= 2.4; z += step) {
            const jitter = 0.45
            nodes.push(
              new THREE.Vector3(
                x + (Math.random() - 0.5) * jitter,
                y + (Math.random() - 0.5) * jitter,
                z + (Math.random() - 0.5) * jitter,
              ),
            )
          }
        }
      }

      const pointGeo = new THREE.BufferGeometry().setFromPoints(nodes)
      const pointMat = new THREE.PointsMaterial({
        color: accent,
        size: 0.11,
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
        sizeAttenuation: true,
      })
      const points = new THREE.Points(pointGeo, pointMat)

      const linkPositions: number[] = []
      const maxLink = 2.7
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          if (nodes[i].distanceTo(nodes[j]) < maxLink) {
            linkPositions.push(nodes[i].x, nodes[i].y, nodes[i].z, nodes[j].x, nodes[j].y, nodes[j].z)
          }
        }
      }
      const linkGeo = new THREE.BufferGeometry()
      linkGeo.setAttribute('position', new THREE.Float32BufferAttribute(linkPositions, 3))
      const linkMat = new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.14, depthWrite: false })
      const links = new THREE.LineSegments(linkGeo, linkMat)

      const group = new THREE.Group()
      group.add(points)
      group.add(links)
      group.rotation.x = -0.32
      group.rotation.y = 0.6
      scene.add(group)

      const resize = () => {
        const { clientWidth, clientHeight } = holder
        if (!clientWidth || !clientHeight) return
        renderer.setSize(clientWidth, clientHeight, false)
        camera.aspect = clientWidth / clientHeight
        camera.updateProjectionMatrix()
      }
      resize()
      const observer = new ResizeObserver(resize)
      observer.observe(holder)

      let pointerX = 0
      let pointerY = 0
      let targetX = 0
      let targetY = 0
      const onPointerMove = (event: PointerEvent) => {
        targetX = (event.clientX / window.innerWidth - 0.5) * 0.5
        targetY = (event.clientY / window.innerHeight - 0.5) * 0.35
      }
      window.addEventListener('pointermove', onPointerMove, { passive: true })

      let visible = true
      const visibility = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? true
        },
        { threshold: 0 },
      )
      visibility.observe(holder)

      let frame = 0
      const clock = new THREE.Clock()
      const tick = () => {
        frame = requestAnimationFrame(tick)
        if (!visible || document.hidden) return
        const t = clock.getElapsedTime()
        pointerX += (targetX - pointerX) * 0.045
        pointerY += (targetY - pointerY) * 0.045
        group.rotation.y = 0.6 + t * 0.055 + pointerX
        group.rotation.x = -0.32 + Math.sin(t * 0.16) * 0.08 + pointerY
        group.position.y = Math.sin(t * 0.28) * 0.18
        renderer.render(scene, camera)
      }
      tick()

      cleanup = () => {
        cancelAnimationFrame(frame)
        observer.disconnect()
        visibility.disconnect()
        window.removeEventListener('pointermove', onPointerMove)
        pointGeo.dispose()
        pointMat.dispose()
        linkGeo.dispose()
        linkMat.dispose()
        renderer.dispose()
        if (renderer.domElement.parentNode === holder) holder.removeChild(renderer.domElement)
      }
    }

    let idleHandle = 0
    let timeoutHandle = 0
    if ('requestIdleCallback' in window) {
      idleHandle = window.requestIdleCallback(() => {
        void start()
      }, { timeout: 4000 })
    } else {
      timeoutHandle = globalThis.setTimeout(() => {
        void start()
      }, 900)
    }

    return () => {
      disposed = true
      if (idleHandle && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleHandle)
      if (timeoutHandle) globalThis.clearTimeout(timeoutHandle)
      cleanup()
    }
  }, [])

  return <div className="hero-scene" ref={holderRef} aria-hidden="true" />
}
