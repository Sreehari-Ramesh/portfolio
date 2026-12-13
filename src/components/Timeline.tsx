import { useEffect, useRef, useState } from 'react'
import type { Role } from '../data'

// Experience as one timeline, newest first, every company laid out the same
// way. Results sit behind a toggle so the list scans quickly; the current
// role starts open. As each company scrolls into view its lines (dates, name, role,
// description, results) rise into place one after another. Lines are only
// hidden once this script is watching ("armed"), so nothing is lost without
// JavaScript, and reduced motion shows everything at once.

export default function Timeline({ roles }: { roles: Role[] }) {
  const list = useRef<HTMLOListElement>(null)
  const [armed, setArmed] = useState(false)
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]))
  const flip = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const root = list.current!
    const io = new IntersectionObserver(
      (entries) => {
        // lines that arrive together reveal one after another
        entries
          .filter((e) => e.isIntersecting)
          .forEach((e, k) => {
            const el = e.target as HTMLElement
            el.style.transitionDelay = `${k * 110}ms`
            el.classList.add('in')
            io.unobserve(el)
          })
      },
      // reveal once a line is a fifth of the way up the screen, so it is seen arriving
      { rootMargin: '0px 0px -20% 0px' },
    )
    root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => io.observe(el))
    setArmed(true)
    return () => io.disconnect()
  }, [])

  return (
    <ol ref={list} className={`timeline${armed ? ' armed' : ''}`}>
      {roles.map((r, i) => (
        <li key={r.org} className={`entry${i === 0 ? ' current' : ''}`}>
          <div className="entry-meta" data-reveal>
            <span className="entry-period">{r.period}</span>
            <span className="entry-place">{r.place}</span>
          </div>
          <div className="entry-main">
            <h3 data-reveal>{r.org}</h3>
            <p className="entry-role" data-reveal>
              {r.role}
            </p>
            <p className="entry-summary" data-reveal>
              {r.summary}
            </p>
            {r.results.length > 0 && (
              <button
                type="button"
                className="toggle results-toggle"
                aria-expanded={open.has(i)}
                aria-controls={`results-${i}`}
                onClick={() => flip(i)}
                data-reveal
              >
                {open.has(i) ? 'Hide results' : `Show ${r.results.length} results`}
              </button>
            )}
            {r.results.length > 0 && (
              <ul className="results" id={`results-${i}`} hidden={!open.has(i)}>
                {r.results.map((x) => (
                  <li key={x.text} data-reveal>
                    {x.figure && <strong className="result-figure">{x.figure}</strong>} {x.text}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}
