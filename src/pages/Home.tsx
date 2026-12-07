import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ResumePreview from '../components/ResumePreview'
import Thumb from '../components/Thumb'
import { sampleResume } from '../resume'
import {
  catalog,
  checklist,
  faqs,
  heroPicks,
  plans,
  quotes,
  roleSearches,
  stats,
} from '../data'

export default function Home() {
  const [pick, setPick] = useState(1)
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const trackRef = useRef<HTMLDivElement>(null)
  const active = heroPicks[pick]

  const scroll = (dir: number) =>
    trackRef.current?.scrollBy({ left: dir * 340, behavior: 'smooth' })

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Resume, CV and cover letter builders</p>
            <h1>A resume recruiters finish reading</h1>
            <p className="lede">
              Answer a few prompts, watch the page compose itself, and download a PDF
              that looks the same on paper as it does on screen. Every layout is built
              to pass an applicant tracking system.
            </p>
            <div className="hero-actions">
              <Link to="/builder" className="btn btn-solid btn-lg">
                Create my resume
              </Link>
              <Link to="/templates" className="btn btn-ghost btn-lg">
                Browse templates
              </Link>
            </div>
            <ul className="micro-list">
              <li>No account needed</li>
              <li>Free PDF download</li>
              <li>Autosaves, or saved to an account</li>
            </ul>
          </div>

          <div className="hero-panel">
            <div className="hero-panel-head">
              <span className="hero-panel-label">Template preview</span>
              <span className="hero-panel-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </div>
            <div className="hero-tabs" role="tablist" aria-label="Preview layout">
              {heroPicks.map((option, i) => (
                <button
                  key={option.label}
                  role="tab"
                  aria-selected={pick === i}
                  className={`hero-tab${pick === i ? ' is-active' : ''}`}
                  onClick={() => setPick(i)}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <div className="hero-preview">
              <Thumb maxScale={0.52}>
                <ResumePreview
                  resume={sampleResume}
                  template={active.template}
                  accent={active.accent}
                />
              </Thumb>
            </div>
            <div className="hero-panel-foot">
              <p>
                <strong>{active.label}</strong> — sample content, real layout
              </p>
              <Link
                to={`/builder?template=${active.template}&accent=${encodeURIComponent(active.accent)}`}
                className="btn btn-solid btn-sm"
              >
                Use this template
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quick start */}
      <section className="quickstart">
        <div className="shell qs-grid">
          {[
            {
              title: 'Resume builder',
              desc: 'Experience, education, skills — with a live A4 page beside the form.',
              to: '/builder',
            },
            {
              title: 'Cover letter builder',
              desc: 'Carry your letterhead and accent ink into a matching letter.',
              to: '/cover-letter',
            },
            {
              title: 'Template gallery',
              desc: 'Compare nineteen layouts and six accent inks on the same content.',
              to: '/templates',
            },
          ].map((card) => (
            <Link to={card.to} className="qs-card" key={card.title}>
              <span className="qs-icon" aria-hidden="true">
                <span />
                <span />
              </span>
              <div>
                <h2>{card.title}</h2>
                <p>{card.desc}</p>
              </div>
              <span className="qs-arrow" aria-hidden="true">
                →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Template carousel */}
      <section className="section" id="templates">
        <div className="shell">
          <div className="carousel-head">
            <div>
              <p className="eyebrow">Resume templates</p>
              <h2>Templates for the job you are actually applying to</h2>
            </div>
            <div className="carousel-actions">
              <button className="round-btn" onClick={() => scroll(-1)} aria-label="Previous templates">
                ←
              </button>
              <button className="round-btn" onClick={() => scroll(1)} aria-label="Next templates">
                →
              </button>
              <Link to="/templates" className="btn btn-outline btn-sm">
                See all templates
              </Link>
            </div>
          </div>

          <div className="carousel" ref={trackRef}>
            <div className="carousel-track">
              {catalog.map((item) => (
                <Link
                  key={item.name}
                  to={`/builder?template=${item.template}&accent=${encodeURIComponent(item.accent)}`}
                  className="car-card"
                >
                  <div className="car-thumb">
                    <Thumb maxScale={0.46}>
                      <ResumePreview
                        resume={sampleResume}
                        template={item.template}
                        accent={item.accent}
                      />
                    </Thumb>
                  </div>
                  <div className="car-meta">
                    <span className="car-name">{item.name}</span>
                    <span className="car-role">{item.role}</span>
                  </div>
                  <span className="car-edit">Edit this template</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Guidance */}
      <section className="section section-tint" id="guide">
        <div className="shell split-grid">
          <div className="split-copy">
            <p className="eyebrow">Guided writing</p>
            <h2>Prompts where you need them, silence where you do not</h2>
            <p>
              Most resumes fail on content, not colour. The builder keeps the form
              short, shows the page while you type, and never hides your words behind a
              paywall to export.
            </p>
            <ul className="checklist">
              {checklist.map((item) => (
                <li key={item}>
                  <span className="check" aria-hidden="true">
                    ✓
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <Link to="/builder" className="btn btn-solid">
              Open the builder
            </Link>
          </div>

          <div className="guidance-art">
            <div className="mini-form">
              <div className="mini-form-head">
                <span className="mini-dot" />
                Experience
              </div>
              <div className="mini-field">
                <span className="mini-label">Job title</span>
                <span className="mini-value">Product Designer</span>
              </div>
              <div className="mini-field">
                <span className="mini-label">Achievements</span>
                <span className="mini-value">
                  Cut route setup from 11 minutes to 4.
                </span>
                <span className="mini-value mini-value-dim">
                  Ran a research panel of 40 customers.
                </span>
              </div>
              <div className="mini-add">+ Add another role</div>
            </div>
            <div className="guidance-sheet">
              <Thumb maxScale={0.44}>
                <ResumePreview resume={sampleResume} template="classic" accent="#1d2333" />
              </Thumb>
            </div>
          </div>
        </div>
      </section>

      {/* Role chips */}
      <section className="section section-tight">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow">Start from an example</p>
              <h2>Find the closest job title</h2>
            </div>
            <p className="section-aside">
              Begin with a layout picked for the field, then replace the sample lines
              with your own results.
            </p>
          </div>
          <div className="chips">
            {roleSearches.map((role) => (
              <Link key={role} to="/templates" className="chip">
                {role}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="statband">
        <div className="shell stat-grid">
          {stats.map((stat) => (
            <div className="stat" key={stat.label}>
              <p className="stat-value">{stat.value}</p>
              <p className="stat-label">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Reviews */}
      <section className="section">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow">From beta testers</p>
              <h2>Tested on real job searches</h2>
            </div>
            <p className="section-aside">
              Unpaid feedback from people who used the builder during an active search.
            </p>
          </div>
          <div className="quote-grid">
            {quotes.map((quote) => (
              <figure className="quote" key={quote.name}>
                <div className="stars" aria-label="Five out of five">
                  ★★★★★
                </div>
                <blockquote>“{quote.body}”</blockquote>
                <figcaption>
                  <strong>{quote.name}</strong>
                  <span>{quote.role}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="section section-tint" id="pricing">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow">Pricing</p>
              <h2>The builder is free. The extras are not.</h2>
            </div>
            <p className="section-aside">
              This is a demonstration project — no payments are taken and everything in
              the builder is already unlocked.
            </p>
          </div>
          <div className="plan-grid">
            {plans.map((plan) => (
              <article
                className={`plan${plan.featured ? ' plan-featured' : ''}`}
                key={plan.name}
              >
                {plan.featured && <span className="plan-badge">Most chosen</span>}
                <h3>{plan.name}</h3>
                <p className="plan-note">{plan.note}</p>
                <p className="plan-price">
                  {plan.price}
                  {plan.period && <span>{plan.period}</span>}
                </p>
                <ul>
                  {plan.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <Link to="/builder" className={`btn ${plan.featured ? 'btn-light' : 'btn-outline'} btn-block`}>
                  {plan.cta}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Applicant tracking systems */}
      <section className="section section-tight" id="ats">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow">Applicant tracking</p>
              <h2>Built to survive the parser</h2>
            </div>
            <p className="section-aside">
              Software usually reads the file before a person does. Everything the
              builder exports keeps the words machine-readable, so a keyword match is
              never decided by the layout.
            </p>
          </div>
          <ul className="checklist">
            <li>
              <span className="check" aria-hidden="true">
                ✓
              </span>
              Real selectable text in the PDF and Word exports
            </li>
            <li>
              <span className="check" aria-hidden="true">
                ✓
              </span>
              Standard section names: summary, experience, education, skills
            </li>
            <li>
              <span className="check" aria-hidden="true">
                ✓
              </span>
              One reading order — titles, employers and dates in the same place each time
            </li>
            <li>
              <span className="check" aria-hidden="true">
                ✓
              </span>
              A single-column Word file with real bullets, not text boxes
            </li>
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="section" id="faq">
        <div className="shell faq-grid">
          <div className="faq-intro">
            <p className="eyebrow">Questions</p>
            <h2>Answered plainly</h2>
            <p className="section-aside">
              Anything else, the builder itself is the fastest way to find out.
            </p>
          </div>
          <div className="faq-list">
            {faqs.map((item, i) => {
              const open = openFaq === i
              return (
                <div className={`faq${open ? ' is-open' : ''}`} key={item.q}>
                  <button
                    className="faq-q"
                    onClick={() => setOpenFaq(open ? null : i)}
                    aria-expanded={open}
                  >
                    <span>{item.q}</span>
                    <span className="faq-sign" aria-hidden="true">
                      {open ? '−' : '+'}
                    </span>
                  </button>
                  {open && <p className="faq-a">{item.a}</p>}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-band">
        <div className="shell cta-inner">
          <h2>Your next role is on the page.</h2>
          <p>
            Start blank or borrow the sample content. You can be finished before the
            kettle boils.
          </p>
          <div className="cta-actions">
            <Link to="/builder" className="btn btn-light btn-lg">
              Create my resume
            </Link>
            <Link to="/cover-letter" className="btn btn-ghost-light btn-lg">
              Write a cover letter
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
