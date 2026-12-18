import { useState } from 'react'
import { EXCHANGES, type Exchange } from './transcripts'

export default function ApiPlayground() {
  const [active, setActive] = useState<Exchange | null>(null)
  const [sending, setSending] = useState(false)

  const run = (exchange: Exchange) => {
    setSending(true)
    setActive(null)
    window.setTimeout(() => {
      setActive(exchange)
      setSending(false)
    }, 260)
  }

  return (
    <div className="demo">
      <div className="demo-head">
        <h3>API playground</h3>
        <p>Pick a call. These responses are the ones the shortener actually returned when it was running here, kept verbatim.</p>
      </div>

      <div className="demo-row">
        {EXCHANGES.map((exchange) => (
          <button key={exchange.id} type="button" className="demo-btn" onClick={() => run(exchange)}>
            <span className={exchange.method === 'POST' ? 'method post' : 'method get'}>{exchange.method}</span>
            <span>{exchange.path}</span>
          </button>
        ))}
      </div>

      <div className="demo-panel">
        {sending ? <p className="demo-idle">sending</p> : null}
        {!sending && !active ? <p className="demo-idle">Choose a request above.</p> : null}
        {active ? (
          <>
            <div className="demo-status">
              <span className={active.status < 400 ? 'chip ok' : 'chip warn'}>{active.status} {active.statusText}</span>
              <span className="demo-time">{active.durationMs} ms</span>
            </div>
            <dl className="demo-headers">
              {Object.entries(active.headers).map(([key, value]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            {active.body ? <pre className="demo-body">{active.body}</pre> : <p className="demo-idle">Empty body. The redirect carries a Location header.</p>}
          </>
        ) : null}
      </div>
    </div>
  )
}
