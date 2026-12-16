import assert from 'node:assert/strict'
import test from 'node:test'
import editor from '../api/editor.js'
import { validate } from '../src/fields.js'
import portfolio from '../src/portfolio.json' with { type: 'json' }

test('checks editable fields before committing', () => {
  assert.equal(validate(portfolio), '')
  assert.ok(validate({ ...portfolio, education: [] }))
  assert.ok(validate({ ...portfolio, projects: [] }))
  const draft = structuredClone(portfolio)
  draft.publications[0].pdf = 'javascript:alert(1)'
  assert.ok(validate(draft))
  draft.publications[0].pdf = '/paper.pdf'
  draft.projects[0].tags = 'text'
  assert.ok(validate(draft))
})

test('authenticates before GitHub access and saves only the loaded revision', async t => {
  const password = 'test-only'
  const sha = 'a'.repeat(40)
  const saved = 'b'.repeat(40)
  process.env.EDITOR_PASSWORD = password
  process.env.GITHUB_PAT = 'test-token'
  const github = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(options.headers.Authorization, 'Bearer test-token')
    assert.equal(url.split('?')[0], 'https://api.github.com/repos/Vidit-01/Vidit-01/contents/src/portfolio.json')
    if (options.method === 'GET') {
      return Response.json({ sha, content: Buffer.from(JSON.stringify(portfolio)).toString('base64') })
    }
    assert.equal(options.method, 'PUT')
    const body = JSON.parse(options.body)
    assert.equal(body.branch, 'main')
    if (body.sha !== sha) return new Response(null, { status: 409 })
    assert.deepEqual(JSON.parse(Buffer.from(body.content, 'base64')), portfolio)
    return Response.json({ content: { sha: saved } })
  })
  function call(body) {
    const headers = { 'content-type': 'application/json' }
    return editor({ method: 'POST', headers, body }, {
      setHeader() {},
      status(status) { return { json: data => ({ status, data }) } },
    })
  }
  assert.equal((await call({ password: 'wrong', action: 'load' })).status, 401)
  assert.equal((await call({ password, action: 'save', sha, content: {} })).status, 400)
  assert.equal(github.mock.callCount(), 0)
  const { data } = await call({ password, action: 'load' })
  assert.deepEqual(data, { sha, content: portfolio })
  assert.deepEqual(await call({ password, action: 'save', ...data }), { status: 200, data: { sha: saved } })
  assert.equal((await call({ password, action: 'save', ...data, sha: saved })).status, 409)
})
