import { useEffect, useRef, useState } from 'react'
import AttentionText from './components/AttentionText'
import ContactForm from './components/ContactForm'
import Cursor from './components/Cursor'
import DotField from './components/DotField'
import Project from './components/Project'
import SocialLinks from './components/SocialLinks'
import StreamText from './components/StreamText'
import ThemeToggle from './components/ThemeToggle'
import Timeline from './components/Timeline'
import ToolRibbons from './components/ToolRibbons'
import { about, earlier, experience, facts, featured, principles, profile, stack, statement } from './data'

const GREETING = `Hi, I’m ${profile.name}.`
const TAGLINE = 'I build AI agents that reason, retrieve and work together.'
const SUBLINE =
  'Three years shipping GenAI to production: multi-agent systems, retrieval pipelines and the backends that run them.'

const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'approach', label: 'Approach' },
  { id: 'stack', label: 'Stack' },
  { id: 'contact', label: 'Contact' },
]

// Fills the signal line as you scroll and lights each section's node once the
// reading line (60% down the viewport) passes it.
function useSignalPath() {
  const path = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState('')

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const el = path.current
      if (!el) return
      const line = window.innerHeight * 0.6
      const rect = el.getBoundingClientRect()
      // the line stops at the centre of the last node's dot
      const nodes = el.querySelectorAll<HTMLElement>('.node')
      const end = nodes[nodes.length - 1]
      const endSize = parseFloat(getComputedStyle(end).fontSize)
      const lineH = end.getBoundingClientRect().top - rect.top + endSize * 0.5
      el.style.setProperty('--line-h', `${lineH}px`)
      const p = Math.min(1, Math.max(0, (line - rect.top) / lineH))
      el.style.setProperty('--p', p.toFixed(4))
      let here = ''
      nodes.forEach((node) => {
        const lit = node.getBoundingClientRect().top < line
        node.classList.toggle('lit', lit)
        if (lit) here = node.closest('section')?.id ?? here
      })
      // the last node sits low on the page, so count reaching the bottom as arriving
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) {
        el.querySelectorAll('.node').forEach((n) => n.classList.add('lit'))
        el.style.setProperty('--p', '1')
        here = 'contact'
      }
      setCurrent(here)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  return { path, current }
}

// Each section opens with its number and a short label above the heading
function SectionHead({ n, label, title }: { n: number; label: string; title: string }) {
  return (
    <>
      <p className="eyebrow" aria-hidden="true">
        <span className="idx">{String(n).padStart(2, '0')}</span> · {label}
      </p>
      <h2 className="node">{title}</h2>
    </>
  )
}

// "Start a conversation" brings the form into view and focuses its first field
function startConversation() {
  const form = document.getElementById('message')
  form?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  window.setTimeout(() => document.getElementById('cf-name')?.focus({ preventScroll: true }), 450)
}

export default function App() {
  const { path, current } = useSignalPath()
  const [showEarlier, setShowEarlier] = useState(false)

  return (
    <>
      <DotField />
      <Cursor />
      <a className="skip" href="#about">
        Skip to content
      </a>

      <header className="nav">
        <div className="nav-bar">
          <a href="#top" className="nav-home" aria-label={`${profile.name}, back to top`}>
            <img src="./portrait.png" width={28} height={28} alt="" />
            <span className="nav-name">{profile.name}</span>
          </a>
          <span className="nav-sep" aria-hidden="true" />
          <nav aria-label="Sections">
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} aria-current={current === s.id ? 'true' : undefined}>
                {s.label}
              </a>
            ))}
          </nav>
          <span className="nav-sep" aria-hidden="true" />
          <ThemeToggle />
        </div>
      </header>

      <main>
        <section className="hero" id="top">
          <div className="hero-inner">
            <div className="hero-copy">
              <div className="identity">
                <img
                  className="avatar"
                  src="./portrait.png"
                  width={72}
                  height={72}
                  alt={`Illustrated portrait of ${profile.name}`}
                />
                <div>
                  <p className="status">
                    <span className="live-dot" aria-hidden="true" />
                    {experience[0].role} at {experience[0].org}
                  </p>
                  <p className="kicker">
                    {experience[0].place}, {profile.location}
                  </p>
                </div>
              </div>
              <StreamText as="h1" text={GREETING} mark={profile.name} delay={500} stepMs={70} byLetter />
              <p className="lede">{TAGLINE}</p>
              <p className="sub">{SUBLINE}</p>
              <div className="actions">
                <a className="btn primary" href="#work">
                  See my work
                </a>
                <a className="btn" href={`mailto:${profile.email}`}>
                  Email me
                </a>
              </div>
            </div>
          </div>
        </section>

        <div className="path" ref={path}>
          <span className="path-line" aria-hidden="true">
            <span className="path-fill" />
          </span>

          <section id="about" className="about">
            <SectionHead n={1} label="about" title="The short version" />
            <div className="about-grid">
              <div className="about-side">
                <AttentionText text={statement.text} links={statement.links} />
                <dl className="facts">
                  {facts.map((f) => (
                    <div key={f.term}>
                      <dt>{f.term}</dt>
                      <dd>{f.detail}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="story-text">
                {about.map((p) => (
                  <p key={p.lead}>
                    <strong>{p.lead}</strong> {p.text}
                  </p>
                ))}
              </div>
            </div>
          </section>

          <section id="work" className="work">
            <SectionHead n={2} label="work" title="Selected work" />
            <p className="section-lede">
              Four systems I've built: offline document AI, agents that book trips, an AI
              presentation studio, and a database you can question in plain language.
            </p>

            <div className="projects">
              {featured.map((p) => (
                <Project key={p.name} project={p} />
              ))}
            </div>

            <div className="earlier-wrap">
              <button
                type="button"
                className="toggle"
                aria-expanded={showEarlier}
                aria-controls="earlier"
                onClick={() => setShowEarlier((v) => !v)}
              >
                {showEarlier ? 'Hide more projects' : `Show ${earlier.length} more projects`}
              </button>
              <ul className="earlier" id="earlier" hidden={!showEarlier}>
                {earlier.map((e) => (
                  <li key={e.repo}>
                    <a href={`${profile.github}/${e.repo}`} target="_blank" rel="noreferrer">
                      <span className="e-name">{e.name}</span>
                      <span className="e-note">{e.note}</span>
                      <span className="e-kind">{e.kind}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section id="experience" className="experience">
            <SectionHead n={3} label="experience" title="Where I've built" />
            <p className="section-lede">
              Three years building AI in production, and what it changed at each place.
            </p>
            <Timeline roles={experience} />
          </section>

          <section id="approach" className="approach">
            <SectionHead n={4} label="approach" title="How I build" />
            <p className="section-lede">Four rules every system I ship has to meet.</p>
            <ul className="principles">
              {principles.map((p) => (
                <li key={p.title}>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </li>
              ))}
            </ul>
          </section>

          <section id="stack" className="stack-section">
            <SectionHead n={5} label="stack" title="What I work with" />
            <p className="section-lede">
              The frameworks, models and infrastructure I use to build, test and ship AI
              systems.
            </p>
            <ToolRibbons groups={stack} />
          </section>

          <section id="contact" className="contact">
            <p className="contact-kicker">
              <span className="idx">06</span> · get in touch
            </p>
            <h2 className="node end contact-title">
              Let's work <span className="line">
                <span className="mark">together</span>.
              </span>
            </h2>
            <p className="contact-lede">
              Hiring for an AI role, planning a project, or have a question about my work? Send a
              message and I'll reply by email.
            </p>
            <div className="contact-actions">
              <button type="button" className="btn primary" onClick={startConversation}>
                Start a conversation
              </button>
              <a className="btn email-pill" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
              <SocialLinks />
            </div>
            <div className="contact-form-wrap" id="message">
              <ContactForm formId={profile.formspreeId} />
            </div>
          </section>
        </div>
      </main>

      <footer className="foot">
        <p>
          {profile.name}, {new Date().getFullYear()}
        </p>
      </footer>
    </>
  )
}
