import { useEffect, useRef, useState } from 'react'
import ApiPlayground from './ApiPlayground'
import RateLimit from './RateLimit'
import JwtFlow from './JwtFlow'

export default function Playground() {
  const hostRef = useRef<HTMLDivElement | null>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true)
          observer.disconnect()
        }
      },
      { rootMargin: '400px' },
    )
    observer.observe(host)
    return () => observer.disconnect()
  }, [])

  return (
    <section id="playground" className="section container playground" ref={hostRef}>
      <div className="section-header">
        <span className="eyebrow">Playground</span>
        <h2>Three things that run, not three pictures</h2>
        <p>Small pieces of the backend work he does, made touchable: a recorded API response, the limiter that answers 429, and a token that stops verifying the moment its payload changes.</p>
      </div>
      <div className="demo-grid">
        {shown ? (
          <>
            <ApiPlayground />
            <RateLimit />
            <JwtFlow />
          </>
        ) : null}
      </div>
    </section>
  )
}
