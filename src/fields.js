export const sections = {
  publications: ['title', 'citation', 'label', 'description', 'pdf', 'code'],
  projects: ['title', 'type', 'summary', 'description', 'tags', 'url', 'image', 'caption'],
  profile: ['abstract', 'interests', 'resume', 'hobbies'],
  experience: ['role', 'company', 'start', 'end', 'bullets'],
  education: ['name', 'url', 'description'],
  achievements: ['title', 'eyebrow', 'description'],
  extracurriculars: ['org', 'role', 'dates', 'note'],
  contactRows: ['label', 'value', 'href'],
}
export const lists = ['tags', 'bullets', 'interests']
export const fixed = ['profile', 'education']
const optional = ['summary', 'pdf', 'code', 'image', 'caption', 'href']

function validLink(value, contact) {
  if (/\s|\\/.test(value)) return false
  if (/^\/(?!\/)/.test(value)) return true
  if (contact && /^(mailto|tel):.+/.test(value)) return true
  return value.startsWith('https://') && URL.canParse(value)
}

export function validate(content) {
  if (!content || Object.keys(content).length !== Object.keys(sections).length) return 'Invalid portfolio.'
  for (const [section, fields] of Object.entries(sections)) {
    const rows = section === 'profile' ? [content.profile] : content[section]
    if (!Array.isArray(rows) || !rows.length || (section === 'education' && rows.length !== 2))
      return 'Check the number of entries in ' + section
    const needsId = !fixed.includes(section) && section !== 'contactRows'
    const seen = new Set()
    for (const [index, row] of rows.entries()) {
      const where = section + ' · entry ' + (index + 1)
      if (!row || typeof row !== 'object' || Array.isArray(row) ||
          Object.keys(row).some(key => !fields.includes(key) && !(needsId && key === 'id')))
        return 'Unexpected fields in ' + where
      if (needsId && (typeof row.id !== 'string' || !/^[\w-]+$/.test(row.id))) return 'Invalid ID in ' + where
      const key = needsId ? row.id : row[fields[0]]
      if (seen.has(key)) return 'Duplicate entry in ' + where
      seen.add(key)
      for (const field of fields) {
        const value = row[field]
        if (optional.includes(field) && (value === undefined || value === '')) continue
        const values = lists.includes(field) ? value : [value]
        if (!Array.isArray(values) || !values.length || values.some(v => typeof v !== 'string' || !v.trim()))
          return 'Fill in ' + field + ' in ' + where
        if (['url','image','pdf','resume','code','href'].includes(field) && !validLink(value, field === 'href'))
          return 'Use HTTPS or a site path for ' + field + ' in ' + where
      }
    }
  }
  return ''
}
