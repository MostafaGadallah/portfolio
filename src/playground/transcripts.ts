// Real exchanges recorded against the URL shortener API running on the dev
// machine, kept verbatim so the terminal and the playground show what the
// service actually answered rather than a plausible-looking example.
export type Exchange = {
  id: string
  label: string
  method: 'GET' | 'POST'
  path: string
  requestBody?: string
  status: number
  statusText: string
  durationMs: number
  headers: Record<string, string>
  body: string
}

export const EXCHANGES: Exchange[] = [
  {
    id: 'create',
    label: 'POST /api/links',
    method: 'POST',
    path: '/api/links',
    requestBody: '{"targetUrl":"https://mostafa-gadallah.vercel.app/projects/api-gateway-platform"}',
    status: 201,
    statusText: 'Created',
    durationMs: 41,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'x-ratelimit-limit': '300',
      'x-ratelimit-remaining': '299',
    },
    body: '{\n  "success": true,\n  "data": {\n    "code": "NciL99F",\n    "targetUrl": "https://mostafa-gadallah.vercel.app/projects/api-gateway-platform",\n    "clicks": 0,\n    "expiresAt": null\n  }\n}',
  },
  {
    id: 'redirect',
    label: 'GET /NciL99F',
    method: 'GET',
    path: '/NciL99F',
    status: 302,
    statusText: 'Found',
    durationMs: 12,
    headers: {
      location: 'https://mostafa-gadallah.vercel.app/projects/api-gateway-platform',
      'cache-control': 'no-store',
    },
    body: '',
  },
  {
    id: 'read',
    label: 'GET /api/links/NciL99F',
    method: 'GET',
    path: '/api/links/NciL99F',
    status: 200,
    statusText: 'OK',
    durationMs: 9,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'x-ratelimit-limit': '300',
      'x-ratelimit-remaining': '298',
    },
    body: '{\n  "success": true,\n  "data": {\n    "code": "NciL99F",\n    "clicks": 2,\n    "lastAccessedAt": "2026-12-18T03:16:44.403Z"\n  }\n}',
  },
]
