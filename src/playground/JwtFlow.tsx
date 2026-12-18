import { useState } from 'react'

const encoder = new TextEncoder()

const b64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

const decodePart = (part: string) => JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/')))

async function sign(payload: object, secret: string) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const head = b64url(encoder.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })))
  const body = b64url(encoder.encode(JSON.stringify(payload)))
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(`${head}.${body}`))
  return `${head}.${body}.${b64url(new Uint8Array(signature))}`
}

async function verify(token: string, secret: string) {
  const [head, body, signature] = token.split('.')
  if (!head || !body || !signature) return 'malformed token'
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify'])
  const raw = Uint8Array.from(atob(signature.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
  const ok = await crypto.subtle.verify('HMAC', key, raw, encoder.encode(`${head}.${body}`))
  if (!ok) return 'signature does not match the payload'
  const claims = decodePart(body) as { exp?: number }
  if (claims.exp && claims.exp * 1000 < Date.now()) return 'token expired'
  return null
}

const SECRET = 'demo-signing-key'

export default function JwtFlow() {
  const [token, setToken] = useState('')
  const [state, setState] = useState('idle')
  const [reason, setReason] = useState<string | null>(null)

  const payload = { sub: 'mostafa', role: 'student', exp: Math.floor(Date.now() / 1000) + 900 }

  const doSign = async () => {
    setToken(await sign(payload, SECRET))
    setState('signed')
    setReason(null)
  }

  const doVerify = async () => {
    const problem = await verify(token, SECRET)
    setState(problem ? 'rejected' : 'verified')
    setReason(problem)
  }

  const doTamper = async () => {
    const [head, body, signature] = token.split('.')
    const claims = decodePart(body) as Record<string, unknown>
    const nextBody = b64url(encoder.encode(JSON.stringify({ ...claims, role: 'admin' })))
    const next = `${head}.${nextBody}.${signature}`
    setToken(next)
    const problem = await verify(next, SECRET)
    setState('tampered')
    setReason(problem)
  }

  const chipClass = state === 'rejected' || state === 'tampered' ? 'chip warn' : state === 'verified' ? 'chip ok' : 'chip'
  const chipText =
    state === 'idle' ? 'not signed yet' : state === 'signed' ? 'signed' : state === 'verified' ? 'verified' : 'rejected'

  return (
    <div className="demo">
      <div className="demo-head">
        <h3>JWT, step by step</h3>
        <p>Signed here in the browser with HMAC-SHA256. Change the payload and the signature stops matching, which is the whole point.</p>
      </div>

      <div className="demo-row">
        <button type="button" className="demo-btn" onClick={doSign}>Sign</button>
        <button type="button" className="demo-btn" onClick={doVerify} disabled={!token}>Verify</button>
        <button type="button" className="demo-btn" onClick={doTamper} disabled={!token}>Tamper with the role</button>
      </div>

      <div className="jwt-parts">
        {(token || 'header.payload.signature').split('.').map((part, index) => (
          <span key={index} className={`jwt-part part-${index}`}>{part}</span>
        ))}
      </div>

      <div className="demo-status">
        <span className={chipClass}>{chipText}</span>
        {reason ? <span className="demo-time">{reason}</span> : null}
      </div>
    </div>
  )
}
