import { useEffect, useRef } from 'react'

/**
 * A quiet layer behind the hero: a slowly turning lattice of nodes and links,
 * the shape of a service graph rather than decoration. Drawn on a 2D canvas
 * with a hand-rolled projection, so it costs a couple of kilobytes instead of
 * a renderer. It stays off small screens and for reduced-motion visitors, and
 * pauses whenever it is off screen or the tab is hidden.
 */

type Node = { x: number; y: number; z: number }

const SPAN = 9
const STEP = 2.25
const JITTER = 0.45
const MAX_LINK = 2.7

export default function HeroScene() {
  const holderRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const holder = holderRef.current
    if (!holder) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (window.innerWidth < 900) return

    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    if (connection && connection.saveData) return
    const kind = connection && connection.effectiveType ? connection.effectiveType : ''
    if (kind.indexOf('2g') >= 0 || kind.indexOf('3g') >= 0) return

    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')
    if (!context) return
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.display = 'block'
    holder.appendChild(canvas)

    const nodes: Node[] = []
    for (let x = -SPAN; x <= SPAN; x += STEP) {
      for (let y = -SPAN * 0.62; y <= SPAN * 0.62; y += STEP) {
        for (let z = -2.4; z <= 2.4; z += STEP) {
          nodes.push({
            x: x + (Math.random() - 0.5) * JITTER,
            y: y + (Math.random() - 0.5) * JITTER,
            z: z + (Math.random() - 0.5) * JITTER,
          })
        }
      }
    }

    const links: Array<[number, number]> = []
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x
        const dy = nodes[i].y - nodes[j].y
        const dz = nodes[i].z - nodes[j].z
        if (Math.sqrt(dx * dx + dy * dy + dz * dz) < MAX_LINK) links.push([i, j])
      }
    }

    let width = 0
    let height = 0
    let dpr = 1
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      width = holder.clientWidth
      height = holder.clientHeight
      if (!width || !height) return
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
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

    const projectedX = new Float32Array(nodes.length)
    const projectedY = new Float32Array(nodes.length)
    const projectedS = new Float32Array(nodes.length)

    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      if (!visible || document.hidden || !width || !height) return
      const t = (now - start) / 1000
      pointerX += (targetX - pointerX) * 0.045
      pointerY += (targetY - pointerY) * 0.045

      const yaw = 0.6 + t * 0.055 + pointerX
      const pitch = -0.32 + Math.sin(t * 0.16) * 0.08 + pointerY
      const bob = Math.sin(t * 0.28) * 0.18
      const cosY = Math.cos(yaw)
      const sinY = Math.sin(yaw)
      const cosX = Math.cos(pitch)
      const sinX = Math.sin(pitch)

      const cx = width / 2
      const cy = height / 2
      const spread = Math.min(width, height) / 11
      const focal = 15

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i]
        const rx = node.x * cosY - node.z * sinY
        const rz = node.x * sinY + node.z * cosY
        const ry = node.y * cosX - rz * sinX + bob
        const rz2 = node.y * sinX + rz * cosX
        const scale = focal / (focal + rz2 + 6)
        projectedX[i] = cx + rx * scale * spread
        projectedY[i] = cy + ry * scale * spread
        projectedS[i] = scale
      }

      context.clearRect(0, 0, width, height)

      context.strokeStyle = 'rgba(180, 68, 28, 0.14)'
      context.lineWidth = 1
      context.beginPath()
      for (const [a, b] of links) {
        context.moveTo(projectedX[a], projectedY[a])
        context.lineTo(projectedX[b], projectedY[b])
      }
      context.stroke()

      context.fillStyle = 'rgba(180, 68, 28, 0.75)'
      for (let i = 0; i < nodes.length; i++) {
        const radius = Math.max(0.7, projectedS[i] * 1.5)
        context.beginPath()
        context.arc(projectedX[i], projectedY[i], radius, 0, Math.PI * 2)
        context.fill()
      }
    }
    // Start after the page is interactive; nothing above the fold waits on it.
    let idleHandle = 0
    let timeoutHandle = 0
    const begin = () => {
      frame = requestAnimationFrame(tick)
    }
    if ('requestIdleCallback' in window) {
      idleHandle = window.requestIdleCallback(begin, { timeout: 4000 })
    } else {
      timeoutHandle = globalThis.setTimeout(begin, 900)
    }

    return () => {
      if (idleHandle && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleHandle)
      if (timeoutHandle) globalThis.clearTimeout(timeoutHandle)
      cancelAnimationFrame(frame)
      observer.disconnect()
      visibility.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      if (canvas.parentNode === holder) holder.removeChild(canvas)
    }
  }, [])

  return <div className="hero-scene" ref={holderRef} aria-hidden="true" />
}
