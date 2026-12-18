import { useEffect, useMemo, useRef, useState } from 'react'
import { EXCHANGES } from './transcripts'

/**
 * Types out a real exchange recorded from the running shortener API. Ink on
 * paper rather than a black window, so it sits in the page's own language.
 * With reduced motion it simply shows the finished exchange.
 */
export default function Terminal() {
  const exchange = EXCHANGES[0]
  const lines = useMemo(() => {
    const request = `$ curl -X ${exchange.method} ${exchange.path} \\\n    -H 'content-type: application/json' \\\n    -d '${exchange.requestBody ?? ''}'`
    const status = `HTTP ${exchange.status} ${exchange.statusText} · ${exchange.durationMs} ms`
    const bodyLines = exchange.body.split('\n')
    const shown = bodyLines.slice(0, 6).join('\n')
    const rest = bodyLines.length - 6
    const body = rest > 0 ? `${shown}\n  … ${rest} more lines, full response in the playground below` : shown
    return [request, status, body]
  }, [exchange])

  const [step, setStep] = useState(0)
  const [typed, setTyped] = useState('')
  const hostRef = useRef<HTMLDivElement | null>(null)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const observer = new IntersectionObserver((entries) => setVisible(entries[0]?.isIntersecting ?? true), { threshold: 0 })
    observer.observe(host)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStep(lines.length)
      setTyped(lines[lines.length - 1] ?? '')
      return
    }
    if (!visible) return
    if (step >= lines.length) {
      const hold = window.setTimeout(() => {
        setStep(0)
        setTyped('')
      }, 4200)
      return () => window.clearTimeout(hold)
    }
    const target = lines[step] ?? ''
    if (typed.length < target.length) {
      const next = window.setTimeout(() => setTyped(target.slice(0, typed.length + 2)), 12)
      return () => window.clearTimeout(next)
    }
    const pause = window.setTimeout(() => {
      setTyped('')
      setStep((value) => value + 1)
    }, step === 0 ? 420 : 620)
    return () => window.clearTimeout(pause)
  }, [lines, step, typed, visible])

  const done = lines.slice(0, step)

  return (
    <div className="terminal" ref={hostRef}>
      <div className="terminal-bar">
        <span className="terminal-dot" aria-hidden="true" />
        <span className="terminal-title">shortener.api — recorded response</span>
        <span className="terminal-meta">{exchange.durationMs} ms</span>
      </div>
      <pre className="terminal-body" aria-live="polite">
        {done.map((line, index) => (
          <span key={index} className={index === 1 ? 'terminal-status' : undefined}>
            {line}
            {'\n'}
          </span>
        ))}
        <span>{typed}</span>
        <span className="terminal-caret" aria-hidden="true">▌</span>
      </pre>
      <div className="terminal-foot">
        <span>POST /api/links</span>
        <span>302 redirect</span>
        <span>click counted</span>
      </div>
    </div>
  )
}
