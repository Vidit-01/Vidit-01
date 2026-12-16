import { useEffect, useRef, useState } from 'react'
import { fixed, lists, sections, validate } from './fields'
import './Editor.css'

const labels = {
  contactRows: 'Contact', pdf: 'Paper PDF link (optional)', code: 'Code link (optional)',
  label: 'Label', citation: 'Authors and year', url: 'Link', href: 'Contact link (optional)',
  summary: 'Short text for tiles without images (optional)',
  tags: 'Tags, one per line', bullets: 'Highlights, one per line', image: 'Image link (optional)',
  caption: 'Featured image caption (optional)', resume: 'Résumé link', eyebrow: 'Venue and year',
  org: 'Organization', interests: 'Research interests, one keyword or phrase per line',
}
const label = key => labels[key] || key[0].toUpperCase() + key.slice(1)

async function request(password, action, data) {
  const response = await fetch('/api/editor', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, redirect: 'error',
    body: JSON.stringify({ password, action, ...data }),
  })
  if (!response.headers.get('content-type')?.includes('application/json'))
    throw new Error('The editor requires the Vercel API. For local use, run vercel dev.')
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'Could not reach the editor.')
  return result
}

export default function Editor() {
  const password = useRef('')
  const [revision, setRevision] = useState(null)
  const [draft, setDraft] = useState(null)
  const [section, setSection] = useState('publications')
  const [index, setIndex] = useState(0)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const dirty = draft !== revision?.content && !!draft

  useEffect(() => {
    if (!dirty) return
    const warn = event => { event.preventDefault(); event.returnValue = true }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  async function unlock(event) {
    event.preventDefault()
    const secret = event.currentTarget.elements.password.value
    setBusy(true)
    setMessage('')
    try {
      const loaded = await request(secret, 'load')
      password.current = secret
      setRevision(loaded)
      setDraft(loaded.content)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusy(false)
    }
  }

  if (!draft) return (
    <main className="editor unlock">
      <a href="/">← Portfolio</a>
      <h1>Portfolio editor</h1>
      <form onSubmit={unlock}>
        <label>Editor password<input type="password" name="password" autoComplete="current-password" required /></label>
        <button className="primary" disabled={busy}>{busy ? 'Opening…' : 'Unlock editor'}</button>
        <p role="status">{message}</p>
      </form>
    </main>
  )

  const profile = section === 'profile'
  const rows = profile ? [draft.profile] : draft[section]
  const row = rows[index]
  const fields = sections[section]

  function update(next, selected) {
    setDraft({ ...draft, [section]: profile ? next[0] : next })
    setIndex(selected)
    setMessage('')
  }

  function add() {
    const entry = Object.fromEntries(fields.map(key => [key, lists.includes(key) ? [] : '']))
    if (section !== 'contactRows') entry.id = crypto.randomUUID()
    update([entry, ...rows], 0)
  }

  function move(to) {
    const next = rows.slice()
    next.splice(index, 1)
    next.splice(to, 0, row)
    update(next, to)
  }

  async function publish() {
    const content = structuredClone(draft)
    for (const item of [content.profile, ...content.projects, ...content.experience]) {
      for (const key of lists) if (item[key]) item[key] = item[key].map(s => s.trim()).filter(Boolean)
    }
    const error = validate(content)
    if (error) return setMessage(error)
    if (!window.confirm('Commit all changes to main and publish the portfolio?')) return
    setBusy(true)
    setMessage('Saving to GitHub…')
    try {
      const { sha } = await request(password.current, 'save', { sha: revision.sha, content })
      setRevision({ sha, content })
      setDraft(content)
      setMessage('Saved to GitHub. The site will update after deployment.')
    } catch (err) {
      setMessage(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="editor">
      <header>
        <a href="/">← Portfolio</a>
        <button disabled={busy} onClick={() => {
          if (dirty && !window.confirm('Discard unpublished changes?')) return
          password.current = ''
          setRevision(null)
          setDraft(null)
          setIndex(0)
          setMessage('')
        }}>Lock editor</button>
      </header>
      <h1>Portfolio editor</h1>
      <fieldset disabled={busy}>
        <nav aria-label="Edit section">
          {Object.keys(sections).map(key => <button key={key} aria-pressed={section === key}
            onClick={() => { setSection(key); setIndex(0) }}>{label(key)}</button>)}
        </nav>
        <div className="workspace">
          <aside>
            {!fixed.includes(section) && <button className="primary" onClick={add}>+ Add entry</button>}
            {section === 'projects' && <p>The first project is featured. The first four appear on the homepage.</p>}
            {section === 'education' && <p>Surround text with ** to highlight it.</p>}
            {profile ? <p>Edit your abstract, research interests, résumé link and hobbies.</p> :
              rows.map((item, i) => <button key={item.id || i} aria-pressed={i === index}
                onClick={() => setIndex(i)}>{i + 1}. {item[fields[0]] || 'Untitled'}</button>)}
          </aside>
          <section>
            {!fixed.includes(section) && <nav>
              <button disabled={!index} onClick={() => move(index - 1)}>↑ Move up</button>
              <button disabled={index === rows.length - 1} onClick={() => move(index + 1)}>↓ Move down</button>
              <button disabled={rows.length === 1} onClick={() => {
                if (window.confirm('Remove this entry from the draft?')) update(rows.filter(r => r !== row), 0)
              }}>Remove</button>
            </nav>}
            {fields.map(key => {
              const list = lists.includes(key)
              const props = {
                value: list ? row[key].join('\n') : row[key] ?? '',
                onChange: event => {
                  const value = event.target.value
                  update(rows.map(r => r === row ? { ...r, [key]: list ? value.split('\n') : value } : r), index)
                },
              }
              return <label key={key}>{section === 'publications' && key === 'label' ? 'Publication status' : label(key)}
                {list || ['description','abstract','hobbies','note'].includes(key)
                  ? <textarea rows={key === 'tags' ? 3 : 7} {...props} /> : <input {...props} />}
              </label>
            })}
          </section>
        </div>
      </fieldset>
      <footer>
        <span role="status">{message || (dirty ? 'Unpublished changes' : 'Up to date with GitHub')}</span>
        <button className="primary" disabled={!dirty || busy} onClick={publish}>Publish changes</button>
      </footer>
    </main>
  )
}
