import { Link } from 'react-router-dom'

const columns = [
  {
    title: 'Builders',
    links: [
      { label: 'Resume builder', to: '/builder' },
      { label: 'CV builder', to: '/builder' },
      { label: 'Cover letter builder', to: '/cover-letter' },
      { label: 'Template gallery', to: '/templates' },
    ],
  },
  {
    title: 'Resume templates',
    links: [
      { label: 'Healthcare', to: '/templates' },
      { label: 'Engineering', to: '/templates' },
      { label: 'Sales and finance', to: '/templates' },
      { label: 'Education', to: '/templates' },
      { label: 'Entry level', to: '/templates' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Writing a summary', to: '/#guide' },
      { label: 'Passing the parser', to: '/#ats' },
      { label: 'Questions', to: '/#faq' },
      { label: 'Pricing', to: '/#pricing' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About this build', to: '/#ats' },
      { label: 'How data is stored', to: '/#faq' },
      { label: 'Contact', to: '/#faq' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="site-foot">
      <div className="shell foot-grid">
        <div className="foot-brand">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <p className="foot-name">Papertrail</p>
          <p className="foot-note">
            A resume builder for people who would rather think about the work than the
            formatting.
          </p>
          <Link to="/builder" className="btn btn-outline btn-sm foot-cta">
            Build my resume
          </Link>
        </div>
        {columns.map((col) => (
          <div key={col.title} className="foot-col">
            <p className="foot-heading">{col.title}</p>
            {col.links.map((link) => (
              <Link key={link.label} to={link.to} className="foot-link">
                {link.label}
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div className="shell foot-base">
        <p>© {new Date().getFullYear()} Papertrail. A portfolio project.</p>
        <p>Made for paper, exported as PDF. Drafts stay in your browser; saved CVs live in your account.</p>
      </div>
    </footer>
  )
}
