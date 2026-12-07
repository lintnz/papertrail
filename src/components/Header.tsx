import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../auth'

type MenuItem = { title: string; desc: string; to: string }
type Menu = { label: string; items: MenuItem[]; foot?: { title: string; desc: string; to: string; cta: string } }

const menus: Menu[] = [
  {
    label: 'Builders',
    items: [
      { title: 'Resume builder', desc: 'Compose a page from your own history.', to: '/builder' },
      { title: 'CV builder', desc: 'The same builder, sized for academic length.', to: '/builder' },
      { title: 'Cover letter builder', desc: 'A matching letter with your letterhead.', to: '/cover-letter' },
    ],
    foot: {
      title: 'Start with a template',
      desc: 'Nineteen layouts, each with its own type scale.',
      to: '/templates',
      cta: 'Browse templates',
    },
  },
  {
    label: 'Templates',
    items: [
      { title: 'The Standard', desc: 'Single column, ruled sections.', to: '/builder?template=classic' },
      { title: 'The Split', desc: 'Sidebar for contact and skills.', to: '/builder?template=modern' },
      { title: 'The Brief', desc: 'Dense, for long careers.', to: '/builder?template=compact' },
      { title: 'The Serif', desc: 'Display name, hairline rules.', to: '/builder?template=elegant' },
    ],
    foot: {
      title: 'See them side by side',
      desc: 'Switch accent inks across all four layouts.',
      to: '/templates',
      cta: 'Open the gallery',
    },
  },
  {
    label: 'Resources',
    items: [
      { title: 'Writing a summary', desc: 'Three sentences that do real work.', to: '/#guide' },
      { title: 'Passing the parser', desc: 'What applicant tracking systems read.', to: '/#ats' },
      { title: 'Pricing', desc: 'What is free and what is not.', to: '/#pricing' },
      { title: 'Questions', desc: 'Length, formats, and data handling.', to: '/#faq' },
    ],
  },
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState<string | null>(null)
  const closeTimer = useRef<number | null>(null)
  const { pathname } = useLocation()
  const { user, loading, signOut } = useAuth()

  const clearClose = () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
  }

  const openMenu = (label: string) => {
    clearClose()
    setMenu(label)
  }

  // Closing waits a moment so the pointer can cross the gap from the trigger
  // down into the panel without the menu vanishing underneath it.
  const closeMenuSoon = () => {
    clearClose()
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null
      setMenu(null)
    }, 180)
  }

  useEffect(() => {
    setOpen(false)
    clearClose()
    setMenu(null)
  }, [pathname])

  useEffect(() => clearClose, [])

  return (
    <header className="site-head">
      <div className="shell head-inner">
        <Link to="/" className="brand" aria-label="Papertrail home">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          Papertrail
        </Link>

        <nav
          className="head-nav"
          aria-label="Main"
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              clearClose()
              setMenu(null)
            }
          }}
        >
          {menus.map((item) => (
            <div
              className="mega"
              key={item.label}
              onMouseEnter={() => openMenu(item.label)}
              onMouseLeave={closeMenuSoon}
            >
              <button
                className={`nav-link mega-trigger${menu === item.label ? ' is-open' : ''}`}
                onClick={() => (menu === item.label ? setMenu(null) : openMenu(item.label))}
                aria-expanded={menu === item.label}
              >
                {item.label}
                <span className="caret" aria-hidden="true">
                  ▾
                </span>
              </button>

              {menu === item.label && (
                <div className="mega-panel">
                  <div className="mega-list">
                    {item.items.map((link) => (
                      <Link
                        to={link.to}
                        key={link.title}
                        className="mega-item"
                        onClick={() => setMenu(null)}
                      >
                        <span className="mega-title">{link.title}</span>
                        <span className="mega-desc">{link.desc}</span>
                      </Link>
                    ))}
                  </div>
                  {item.foot && (
                    <div className="mega-cta">
                      <p className="mega-cta-title">{item.foot.title}</p>
                      <p className="mega-cta-desc">{item.foot.desc}</p>
                      <Link
                        to={item.foot.to}
                        className="btn btn-solid btn-sm"
                        onClick={() => setMenu(null)}
                      >
                        {item.foot.cta}
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          <NavLink to="/builder" className="nav-link">
            Resume builder
          </NavLink>
          <NavLink to="/cover-letter" className="nav-link">
            Cover letters
          </NavLink>
        </nav>

        <div className="head-actions">
          {!loading && user ? (
            <>
              <Link to="/documents" className="text-link">
                My CVs
              </Link>
              <button className="text-link text-link-btn" onClick={() => void signOut()}>
                Sign out
              </button>
            </>
          ) : (
            <Link to="/login" className="text-link">
              Log in
            </Link>
          )}
          <Link to="/builder" className="btn btn-solid btn-sm">
            Build my resume
          </Link>
          <button
            className="burger"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span className={open ? 'burger-line open' : 'burger-line'} />
          </button>
        </div>
      </div>

      {open && (
        <nav className="mobile-nav" aria-label="Mobile">
          {menus.flatMap((item) => item.items).map((link) => (
            <Link key={link.title} to={link.to}>
              {link.title}
            </Link>
          ))}
          <Link to="/templates">Template gallery</Link>
          {user ? (
            <>
              <Link to="/documents">My CVs</Link>
              <button className="mobile-signout" onClick={() => void signOut()}>
                Sign out
              </button>
            </>
          ) : (
            <Link to="/login">Log in</Link>
          )}
          <Link to="/builder" className="btn btn-solid btn-sm">
            Build my resume
          </Link>
        </nav>
      )}
    </header>
  )
}
