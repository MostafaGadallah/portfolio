import { useEffect, useRef } from 'react'

const ORBS = [
  { top: '8%', left: '4%', size: 320, phase: 0, drift: 90, tint: 10 },
  { top: '22%', left: '78%', size: 240, phase: 1.7, drift: 140, tint: 8 },
  { top: '42%', left: '12%', size: 180, phase: 3.1, drift: 110, tint: 7 },
  { top: '58%', left: '68%', size: 360, phase: 4.4, drift: 160, tint: 9 },
  { top: '76%', left: '26%', size: 220, phase: 5.6, drift: 120, tint: 7 },
  { top: '92%', left: '82%', size: 280, phase: 2.4, drift: 100, tint: 6 },
]

export default function ScrollOrbs() {
  const layerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const layer = layerRef.current
    if (!layer) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (window.innerWidth < 900) return

    const nodes = Array.from(layer.children) as HTMLElement[]
    let frame = 0
    let ticking = false

    const render = () => {
      ticking = false
      const progress = window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      nodes.forEach((node, index) => {
        const orb = ORBS[index]
        if (!orb) return
        const wave = Math.sin(progress * Math.PI * 2 + orb.phase)
        const scale = 0.86 + wave * 0.18
        node.style.transform = `translate3d(0, ${(wave * orb.drift).toFixed(1)}px, 0) scale(${scale.toFixed(3)})`
        node.style.opacity = (0.55 + wave * 0.25).toFixed(3)
      })
    }

    const onScroll = () => {
      if (ticking) return
      ticking = true
      frame = requestAnimationFrame(render)
    }

    render()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div className="scroll-orbs" ref={layerRef} aria-hidden="true">
      {ORBS.map((orb, index) => (
        <span
          key={index}
          style={{
            top: orb.top,
            left: orb.left,
            width: orb.size,
            height: orb.size,
            background: `radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--accent) ${orb.tint}%, transparent) 0%, transparent 70%)`,
          }}
        />
      ))}
    </div>
  )
}
