import { useMemo, useState } from 'react'

// The limiter from the API monitoring project: a fixed window that counts hits
// per client and answers 429 once the count reaches the maximum, setting
// X-RateLimit-Limit and X-RateLimit-Remaining on every response.
const PROFILES = [
  { id: 'global', label: 'every route', max: 300, windowMinutes: 15 },
  { id: 'mutation', label: 'writes only', max: 60, windowMinutes: 15 },
]

function formatClock(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return minutes > 0 ? `${minutes}m ${String(rest).padStart(2, '0')}s` : `${rest}s`
}

export default function RateLimit() {
  const [profileId, setProfileId] = useState('global')
  const [perMinute, setPerMinute] = useState(30)
  const profile = PROFILES.find((item) => item.id === profileId) ?? PROFILES[0]

  const result = useMemo(() => {
    const seconds = profile.windowMinutes * 60
    const perSecond = perMinute / 60
    const buckets = 30
    const bucketSeconds = seconds / buckets
    const allowed: number[] = []
    const blocked: number[] = []
    let count = 0
    let firstBlockedAt: number | null = null

    for (let bucket = 0; bucket < buckets; bucket++) {
      let ok = 0
      let no = 0
      for (let s = 0; s < bucketSeconds; s++) {
        count += perSecond
        if (count > profile.max + 1e-9) {
          no += 1
          if (firstBlockedAt === null) firstBlockedAt = Math.round(bucket * bucketSeconds + s)
        } else {
          ok += 1
        }
      }
      allowed.push(Math.round(ok))
      blocked.push(Math.round(no))
    }

    const total = Math.round(perMinute * profile.windowMinutes)
    const rejected = blocked.reduce((sum, value) => sum + value, 0)
    return { allowed, blocked, total, rejected, firstBlockedAt, allowedTotal: Math.max(0, total - rejected) }
  }, [perMinute, profile])

  const peak = Math.max(1, ...result.allowed, ...result.blocked)

  return (
    <div className="demo">
      <div className="demo-head">
        <h3>Rate limiter</h3>
        <p>A fixed window of {profile.max} requests per {profile.windowMinutes} minutes. Drag the traffic and watch the moment it tips into 429.</p>
      </div>

      <div className="demo-row">
        {PROFILES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={item.id === profileId ? 'demo-btn active' : 'demo-btn'}
            onClick={() => setProfileId(item.id)}
          >
            {item.label} · {item.max}/{item.windowMinutes}m
          </button>
        ))}
      </div>

      <label className="demo-slider">
        <span>{perMinute} requests / minute · max 120</span>
        <input type="range" min={5} max={120} step={5} value={perMinute} onChange={(event) => setPerMinute(Number(event.target.value))} />
      </label>

      <div className="limit-strip" aria-hidden="true">
        {result.allowed.map((value, index) => (
          <span key={index} className="limit-col">
            <i className="allow" style={{ height: `${(value / peak) * 100}%` }} />
            <i className="block" style={{ height: `${((result.blocked[index] ?? 0) / peak) * 100}%` }} />
          </span>
        ))}
      </div>

      <dl className="demo-stats">
        <div><dt>sent</dt><dd>{result.total}</dd></div>
        <div><dt>allowed</dt><dd>{result.allowedTotal}</dd></div>
        <div><dt>429</dt><dd className={result.rejected > 0 ? 'warn-text' : ''}>{result.rejected}</dd></div>
        <div><dt>first 429</dt><dd>{result.firstBlockedAt === null ? 'none' : formatClock(result.firstBlockedAt)}</dd></div>
      </dl>
    </div>
  )
}
