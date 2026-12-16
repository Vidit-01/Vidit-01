import content from './portfolio.json'
import { lazy, Suspense, useEffect, useState } from 'react'
import './App.css'

const Brainrot = lazy(() => import('./Brainrot.jsx'))

const navItems = [
  ['01', 'Abstract', 'article', 'abstract'],
  ['02', 'Publications', 'format_list_bulleted', 'publications'],
  ['03', 'Experience', 'psychology', 'work-exp'],
  ['04', 'Projects', 'code_blocks', 'project'],
  ['05', 'Education', 'school', 'education'],
  ['06', 'Achievements', 'workspace_premium', 'achievements'],
  ['07', 'Extracurriculars', 'groups', 'extracurriculars'],
  ['08', 'Hobbies', 'favorite', 'hobbies'],
]

const Editor = lazy(() => import('./Editor.jsx'))
const { publications, projects, achievements, extracurriculars, contactRows, profile, experience, education } = content
const RESUME_URL = profile.resume
const THEME_COLORS = { light: '#f7f3f2', dark: '#1e1e1e' }

function readStoredTheme() {
  try {
    const stored = localStorage.getItem('theme')
    return stored === 'light' || stored === 'dark' ? stored : null
  } catch {
    return null
  }
}

function useTheme() {
  const [theme, setTheme] = useState(() => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'))

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
  }, [theme])

  // Follow the OS setting until the visitor picks a theme explicitly.
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (event) => {
      if (!readStoredTheme()) setTheme(event.matches ? 'dark' : 'light')
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    try {
      localStorage.setItem('theme', next)
    } catch {
      // Storage can be unavailable (private mode); the toggle still works for this visit.
    }
    setTheme(next)
  }

  return [theme, toggleTheme]
}

function ThemeToggle({ theme, onToggle }) {
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button className="theme-toggle" type="button" onClick={onToggle} aria-label={`Switch to ${next} mode`}>
      <span className="material-symbols-outlined" aria-hidden="true">
        {theme === 'dark' ? 'light_mode' : 'dark_mode'}
      </span>
      <span>{next} mode</span>
    </button>
  )
}

function MobileBar({ theme, onToggleTheme }) {
  return (
    <header className="mobile-bar">
      <a className="mobile-bar-brand" href="/">ARCHIVE.01</a>
      <div className="mobile-bar-actions">
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        <a className="pdf-button" href={RESUME_URL} target="_blank" rel="noreferrer">Resume</a>
      </div>
    </header>
  )
}

function Sidebar({ activeId = 'abstract', theme, onToggleTheme }) {
  return (
    <aside className="sidebar" data-active-section={activeId} aria-label="Archive navigation">
      <div>
        <div className="brand-block">
          <p className="brand-mark">ARCHIVE.01</p>
          <p>Vol. 2026 / Portfolio</p>
        </div>

        <nav className="archive-nav">
          {navItems.map(([number, label, icon, id]) => (
            <a className={id === activeId ? 'active' : ''} href={`/#${id}`} key={id}>
              <span className="material-symbols-outlined" aria-hidden="true">
                {icon}
              </span>
              <span>{number} {label}</span>
            </a>
          ))}
        </nav>
      </div>

      <div className="sidebar-footer">
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        <a className="pdf-button" href={RESUME_URL} target="_blank" rel="noreferrer">Resume PDF</a>
      </div>
    </aside>
  )
}

function AuthorMetadata({ collapsed, onOpen, onClose }) {
  return (
    <aside className={`author-metadata ${collapsed ? 'is-collapsed' : ''}`} aria-label="Author metadata">
      <button className="contact-pill" type="button" onClick={onOpen}>
        <span className="material-symbols-outlined" aria-hidden="true">alternate_email</span>
        <span>Contact</span>
      </button>
      <div className="metadata-card">
        <button className="metadata-close" type="button" onClick={onClose} aria-label="Collapse contact menu">
          <span className="material-symbols-outlined" aria-hidden="true">close</span>
        </button>
        <h2>Author Metadata</h2>
        <dl>
          {contactRows.map(({ label, value, href }) => (
            <div key={label}>
              <dt>{label}:</dt>
              <dd>
                {href ? (
                  <a href={href} target={href.startsWith('mailto:') ? undefined : '_blank'} rel={href.startsWith('mailto:') ? undefined : 'noreferrer'}>
                    {value}
                  </a>
                ) : (
                  value
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  )
}

function SectionHeader({ number, title }) {
  return (
    <div className="section-header">
      <span className="section-number"><span>Section </span>[{number}]</span>
      <h2>{title}</h2>
    </div>
  )
}

function Tags({ items }) {
  return (
    <div className="tag-row">
      {items.map((tag) => (
        <span className={tag.startsWith('#') ? 'hash' : ''} key={tag}>
          {tag}
        </span>
      ))}
    </div>
  )
}

function ProjectCard({ project, wide }) {
  const [open, setOpen] = useState(false)
  const { id, title, type, description, tags, url, image, caption } = project
  return (
    <article className={wide ? 'project-tile wide' : 'project-tile'}>
      <p className="citation">{type}</p>
      <h3>
        <button aria-expanded={open} aria-controls={`details-${id}`} onClick={() => setOpen(!open)}>
          {title}
          <span aria-hidden="true">{open ? '−' : '+'}</span>
        </button>
      </h3>
      {wide && image && (
        <a className="project-plot" href={image} target="_blank" rel="noreferrer" aria-label={`Open figure for ${title}`}>
          <img loading="lazy" src={image} alt={caption || title} />
        </a>
      )}
      {!open && !(wide && image) && project.summary && <p className="tile-summary">{project.summary}</p>}
      <div id={`details-${id}`} className="project-details" hidden={!open}>
        <p>{description}</p>
        {wide && caption && <p className="plot-caption">{caption}</p>}
      </div>
      <div className="project-foot">
        <Tags items={tags} />
        <a href={url} target="_blank" rel="noreferrer" aria-label={`View repository for ${title}`}>Repo ↗</a>
      </div>
    </article>
  )
}

function TimelineItem({ role, company, start, end, bullets, children }) {
  return (
    <article className="timeline-item">
      <div className="venue-label">
        {start} – {end}
      </div>
      <p className="citation">{company}</p>
      <h3>{role}</h3>
      {bullets?.length ? (
        <ul className="timeline-bullets">
          {bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      ) : (
        <p>{children}</p>
      )}
    </article>
  )
}

function ProjectsArchive({ expanded = false }) {
  const visibleProjects = expanded ? projects : projects.slice(0, 4)
  return (
    <div className="projects-archive">
      <SectionHeader number="4" title="Projects" />
      <div className="projects-layout">
        {visibleProjects.map((project, index) => {
          // Prefer the illustrated project in each pair, otherwise alternate widths.
          const partner = visibleProjects[index % 2 ? index - 1 : index + 1]
          const wide = !partner || (Boolean(project.image) !== Boolean(partner.image)
            ? Boolean(project.image)
            : index % 4 === 0 || index % 4 === 3)
          return <ProjectCard key={project.id} project={project} wide={wide} />
        })}
      </div>

      {!expanded && projects.length > 4 ? (
        <a className="show-more-button" href="/projects">
          <span>Show More</span>
          <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
        </a>
      ) : null}
    </div>
  )
}

function EducationSection() {
  return (
    <section className="page-section" id="education">
      <SectionHeader number="5" title="Academic Background" />

      <div className="education-grid">
        <figure className="taped-image edu-image first">
          <img
            src="https://www.collegebatch.com/static/clg-gallery/dwarkadas-j-sanghvi-college-of-engineering-mumbai-213187.webp"
            alt=""
          />
          <figcaption>Fig 5.1 / DJSCE — Undergraduate Studies</figcaption>
        </figure>

        <div className="edu-copy">
          <a className="institution-card" href={education[0].url} target="_blank" rel="noreferrer">
            <span>Institutional Link</span>
            {education[0].name}
          </a>
          <p>{education[0].description.split('**').map((part, index) => index % 2 ? <mark key={index}>{part}</mark> : part)}</p>
        </div>

        <div className="edu-copy lower">
          <a className="institution-card" href={education[1].url} target="_blank" rel="noreferrer">
            <span>Institutional Link</span>
            {education[1].name}
          </a>
          <p>{education[1].description.split('**').map((part, index) => index % 2 ? <mark key={index}>{part}</mark> : part)}</p>
        </div>

        <figure className="taped-image edu-image second">
          <img
            src="https://i.ytimg.com/vi/Z8OP6dPXtSY/sddefault.jpg"
            alt=""
          />
          <figcaption>Fig 5.2 / JNV Palghar — Early Foundations</figcaption>
        </figure>
      </div>
    </section>
  )
}

function PublicationCard({ publication }) {
  const { title, citation, pdf, code } = publication
  const link = pdf || code
  return (
    <article className="publication-card">
      <h3>{link ? <a href={link} target="_blank" rel="noreferrer">{title}</a> : title}</h3>
      {pdf && <a className="paper-link" href={pdf} target="_blank" rel="noreferrer" aria-label={`Paper PDF for ${title}`}>PDF ↗</a>}
      <p className="citation">{citation.replace(/\s*\(\d{4}\)$/, '')}</p>
    </article>
  )
}

function AchievementCard({ achievement }) {
  return (
    <article className={`achievement-card ${achievement.tone === 'red' ? 'accent' : ''}`}>
      <p>{achievement.eyebrow}</p>
      <h3>{achievement.title}</h3>
      <span>{achievement.description}</span>
    </article>
  )
}

function App() {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/'
  const isBrainrotPage = pathname === '/brainrot'

  if (pathname === '/edit') return <Suspense fallback={null}><Editor /></Suspense>

  if (isBrainrotPage) {
    return (
      <Suspense fallback={<div className="brainrot-boot" />}>
        <Brainrot />
      </Suspense>
    )
  }

  return <Portfolio />
}

function Portfolio() {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/'
  const isProjectsPage = pathname === '/projects'
  const [activeId, setActiveId] = useState(isProjectsPage ? 'project' : 'abstract')
  const [isContactAutoCollapsed, setIsContactAutoCollapsed] = useState(false)
  const [isContactManuallyClosed, setIsContactManuallyClosed] = useState(false)
  const [isContactPinnedOpen, setIsContactPinnedOpen] = useState(false)
  const [theme, toggleTheme] = useTheme()
  const isMetadataOpen = (!isContactAutoCollapsed && !isContactManuallyClosed) || isContactPinnedOpen

  useEffect(() => {
    document.title = isProjectsPage
      ? 'Project Archive · Vidit Gupta'
      : 'Vidit Gupta | ML Research & IT Portfolio'
  }, [isProjectsPage])

  useEffect(() => {
    const images = [...document.querySelectorAll('.taped-image')]
    const imageObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle('is-screen-focus', entry.isIntersecting)
        })
      },
      {
        rootMargin: '-28% 0px -28% 0px',
        threshold: 0.35,
      },
    )

    images.forEach((image) => imageObserver.observe(image))

    return () => imageObserver.disconnect()
  }, [isProjectsPage])

  useEffect(() => {
    if (isProjectsPage) return undefined

    const sectionIds = navItems.map(([, , , id]) => id)
    const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean)
    let frameId = 0

    const updateActiveSection = () => {
      const focusLine = window.innerHeight * 0.36
      let currentId = sections[0]?.id ?? 'abstract'

      sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= focusLine) {
          currentId = section.id
        }
      })

      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - window.innerHeight * 0.18) {
        currentId = sections.at(-1)?.id ?? currentId
      }

      setActiveId(currentId)
    }

    const requestActiveUpdate = () => {
      cancelAnimationFrame(frameId)
      frameId = requestAnimationFrame(updateActiveSection)
    }

    frameId = requestAnimationFrame(updateActiveSection)
    window.addEventListener('scroll', requestActiveUpdate, { passive: true })
    window.addEventListener('resize', requestActiveUpdate)

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('scroll', requestActiveUpdate)
      window.removeEventListener('resize', requestActiveUpdate)
    }
  }, [isProjectsPage])

  useEffect(() => {
    const updateContactState = () => {
      const shouldCollapse = window.scrollY > 140 || window.innerWidth < 1180
      setIsContactAutoCollapsed(shouldCollapse)
      if (!shouldCollapse) {
        setIsContactPinnedOpen(false)
      }
    }

    updateContactState()
    window.addEventListener('scroll', updateContactState, { passive: true })
    window.addEventListener('resize', updateContactState)

    return () => {
      window.removeEventListener('scroll', updateContactState)
      window.removeEventListener('resize', updateContactState)
    }
  }, [])

  return (
    <>
      <Sidebar activeId={activeId} theme={theme} onToggleTheme={toggleTheme} />
      <AuthorMetadata
        collapsed={!isMetadataOpen}
        onOpen={() => {
          setIsContactManuallyClosed(false)
          setIsContactPinnedOpen(true)
        }}
        onClose={() => {
          setIsContactManuallyClosed(true)
          setIsContactPinnedOpen(false)
        }}
      />
      <main className={`manuscript-shell ${isMetadataOpen ? 'metadata-open' : 'metadata-collapsed'}`}>
        <MobileBar theme={theme} onToggleTheme={toggleTheme} />
        {isProjectsPage ? (
          <article className="manuscript project-manuscript">
            <section className="title-area page-section projects-title" id="project">
              <h1>
                Project Archive <br />
                <em>Extended Index.</em>
              </h1>
            </section>

            <section className="page-section">
              <ProjectsArchive expanded />
            </section>
          </article>
        ) : (
        <article className="manuscript">
          <section className="title-area page-section" id="title">
            <h1>
              Vidit Gupta <br />
              <em>Research Portfolio.</em>
            </h1>
          </section>

          <section className="page-section" id="abstract">
            <SectionHeader number="1" title="Abstract" />
            <div className="abstract-card">
              <p>{profile.abstract}</p>
            </div>
          </section>

          {profile.interests.length > 0 && (
            <div className="interests">
              <strong>Research interests</strong>
              <Tags items={profile.interests} />
            </div>
          )}

          <section className="page-section" id="publications">
            <SectionHeader number="2" title="Publications" />
            <div className="publication-stack">
              {publications.map((publication) => (
                <PublicationCard publication={publication} key={publication.id} />
              ))}
            </div>
          </section>

          <section className="page-section" id="work-exp">
            <SectionHeader number="3" title="Work Experience" />
            <div className="publication-stack">
              {experience.map(item => <TimelineItem key={item.id} {...item} />)}
            </div>
          </section>

          <section className="page-section" id="project">
            <ProjectsArchive />
          </section>

          <EducationSection />

          <section className="page-section" id="achievements">
            <SectionHeader number="6" title="Achievements" />
            <div className="achievement-stack">
              {achievements.map((achievement) => (
                <AchievementCard achievement={achievement} key={achievement.id} />
              ))}
            </div>
          </section>

          <section className="page-section" id="extracurriculars">
            <SectionHeader number="7" title="Extracurriculars" />
            <p className="extra-affiliation">Student clubs and committees at Dwarkadas J. Sanghvi College of Engineering.</p>
            <ul className="extra-list">
              {extracurriculars.map((item) => (
                <li key={item.id}>
                  <div className="extra-meta">
                    <span className="extra-dates">{item.dates}</span>
                    <span className="extra-org">{item.org}</span>
                  </div>
                  <div className="extra-body">
                    <strong>{item.role}</strong>
                    <span>{item.note}</span>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="page-section" id="hobbies">
            <SectionHeader number="8" title="Hobbies" />

            <div className="hobby-header">
              <div className="hobby-header-left">
                <blockquote className="hobby-quote">
                  “If you want to grant your own wish, then you should clear your own path to it.”
                  <span>— Makise Kurisu, Steins;Gate</span>
                </blockquote>
                <p className="closing-note">{profile.hobbies}</p>
              </div>

              <figure className="taped-image hobby-feature-img">
                <img
                  src="https://m.media-amazon.com/images/M/MV5BZjI1YjZiMDUtZTI3MC00YTA5LWIzMmMtZmQ0NTZiYWM4NTYwXkEyXkFqcGc@._V1_QL75_UX380_CR0,4,380,562_.jpg"
                  alt="Steins;Gate key art"
                />
                <figcaption>Fig 8.1 / Steins;Gate — Anime</figcaption>
              </figure>
            </div>
          </section>

        </article>
        )}

        <footer className="page-footer">
          <div className="footer-brand">
            <img src="/favicon.png" alt="Vidit Gupta brand mark" width="32" height="32" />
            <div>
              <strong>Vidit Gupta</strong>
              <span>ML Research · IT @ DJSCE</span>
            </div>
          </div>
          <nav className="footer-nav" aria-label="Footer">
            <a href="/#abstract">Abstract</a>
            <a href="/#publications">Publications</a>
            <a href="/#project">Projects</a>
            <a href="/projects">Archive</a>
            <a href="/edit">Edit</a>
          </nav>
          <div className="footer-links">
            {contactRows.filter(row => row.href && ['GitHub', 'LinkedIn'].includes(row.label)).map(row => (
              <a key={row.label} href={row.href} target="_blank" rel="noreferrer">{row.label}</a>
            ))}
            <a href={RESUME_URL} target="_blank" rel="noreferrer">Resume</a>
          </div>
        </footer>
      </main>

      <a className="floating-attachment" href={isProjectsPage ? '#project' : '#title'} aria-label="Back to top">
        <span className="material-symbols-outlined" aria-hidden="true">
          vertical_align_top
        </span>
      </a>
    </>
  )
}

export default App
