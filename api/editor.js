import { createHash, timingSafeEqual } from 'node:crypto'
import { Buffer } from 'node:buffer'
import { env } from 'node:process'
import { validate } from '../src/fields.js'

const endpoint = 'https://api.github.com/repos/Vidit-01/Vidit-01/contents/src/portfolio.json'
const digest = value => createHash('sha256').update(value).digest()
const failures = new Map()

export default async function editor(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const fail = (status, error) => res.status(status).json({ error })
  if (req.method !== 'POST') return fail(405, 'POST required.')
  if (req.headers['content-type'] !== 'application/json' ||
      (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin'))
    return fail(403, 'Open the editor on the portfolio site.')
  if (!env.EDITOR_PASSWORD || !env.GITHUB_PAT) return fail(503, 'Configure EDITOR_PASSWORD and GITHUB_PAT in Vercel first.')

  // Best-effort per-instance throttling, in addition to any edge rules.
  const ip = req.headers['x-real-ip'] || req.socket?.remoteAddress
  const now = Date.now()
  for (const [key, value] of failures) if (value.until <= now) failures.delete(key)
  const attempt = failures.get(ip) || { count: 0, until: now + 60000 }
  if (attempt.count >= 6) return fail(429, 'Try again in a minute.')
  const { password, action, content, sha } = req.body || {}
  if (typeof password !== 'string' || !timingSafeEqual(digest(password), digest(env.EDITOR_PASSWORD))) {
    attempt.count++
    failures.set(ip, attempt)
    return fail(401, 'Incorrect editor password.')
  }
  failures.delete(ip)
  const save = action === 'save'
  if (!save && action !== 'load') return fail(400, 'Unknown action.')
  const headers = { Authorization: 'Bearer ' + env.GITHUB_PAT, 'Content-Type': 'application/json' }
  let body
  if (save) {
    if (typeof sha !== 'string' || !/^[0-9a-f]{40}$/.test(sha)) return fail(400, 'Missing revision.')
    const error = validate(content)
    if (error) return fail(400, error)
    const file = Buffer.from(JSON.stringify(content, null, 2) + '\n')
    if (file.length > 500000) return fail(413, 'Portfolio is too large.')
    body = JSON.stringify({ message: 'Update research portfolio', branch: 'main', sha, content: file.toString('base64') })
  }
  try {
    const response = await fetch(endpoint + (save ? '' : '?ref=main'), {
      method: save ? 'PUT' : 'GET', headers, body, redirect: 'error', signal: AbortSignal.timeout(12000),
    })
    if (response.status === 409) return fail(409, 'Another edit was published. Copy your changes before reloading.')
    if (!response.ok) return fail(502, 'Check GitHub access and src/portfolio.json on main (GitHub ' + response.status + ').')
    const result = await response.json()
    if (save) return res.status(200).json({ sha: result.content.sha })
    const portfolio = JSON.parse(Buffer.from(result.content, 'base64').toString())
    const error = validate(portfolio)
    if (error) return fail(502, error)
    return res.status(200).json({ content: portfolio, sha: result.sha })
  } catch {
    return fail(502, 'Could not confirm the GitHub revision. Check the repository before retrying.')
  }
}
