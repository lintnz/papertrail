import { Fragment } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import type { Education, Experience, Resume, TemplateId } from '../resume'

type Props = {
  resume: Resume
  template: TemplateId
  accent: string
  id?: string
}

const lines = (text: string) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

const pairs = (text: string) =>
  lines(text).map((line) => {
    const [label, ...rest] = line.split(/\s*[—–|]\s*/)
    return { label, detail: rest.join(' — ') }
  })

function ContactList({ items }: { items: string[] }) {
  return (
    <ul className="rs-contact-list">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

function LangList({ items }: { items: { label: string; level: string }[] }) {
  return (
    <ul className="rs-langs">
      {items.map((item) => (
        <li key={item.label}>
          <span>{item.label}</span>
          {item.level && <span className="rs-lang-level">{item.level}</span>}
        </li>
      ))}
    </ul>
  )
}

function Bars({ items }: { items: string[] }) {
  return (
    <ul className="rs-bars">
      {items.map((skill, i) => (
        <li key={skill}>
          <span className="rs-bar-name">{skill}</span>
          <span className="rs-bar-track">
            <span className="rs-bar-fill" style={{ width: `${Math.max(38, 96 - i * 13)}%` }} />
          </span>
        </li>
      ))}
    </ul>
  )
}

function CertList({ items }: { items: { label: string; detail: string }[] }) {
  return (
    <>
      {items.map((item) => (
        <div className="rs-cert" key={item.label}>
          <p className="rs-cert-name">{item.label}</p>
          {item.detail && <p className="rs-cert-detail">{item.detail}</p>}
        </div>
      ))}
    </>
  )
}

function Block({
  label,
  children,
  heading = 'rs-heading',
}: {
  label: string
  children: ReactNode
  heading?: string
}) {
  return (
    <section className="rs-section">
      <h3 className={heading}>{label}</h3>
      {children}
    </section>
  )
}

function JobList({ jobs }: { jobs: Experience[] }) {
  return (
    <>
      {jobs.map((job) => {
        const bullets = lines(job.bullets)
        if (!job.role && !job.company && bullets.length === 0) return null
        return (
          <article className="rs-job" key={job.id}>
            <div className="rs-job-top">
              <div>
                <h4 className="rs-role">{job.role || 'Role title'}</h4>
                {job.company && (
                  <p className="rs-company">
                    {job.company}
                    {job.location ? ` — ${job.location}` : ''}
                  </p>
                )}
              </div>
              {(job.start || job.end) && (
                <p className="rs-dates">{[job.start, job.end].filter(Boolean).join(' – ')}</p>
              )}
            </div>
            {bullets.length > 0 && (
              <ul className="rs-list">
                {bullets.map((bullet, i) => (
                  <li key={i}>{bullet}</li>
                ))}
              </ul>
            )}
          </article>
        )
      })}
    </>
  )
}

function EduNotes({ notes }: { notes?: string }) {
  const items = lines(notes ?? '')
  if (items.length === 0) return null
  return (
    <ul className="rs-list rs-edu-notes">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

function EduList({ items }: { items: Education[] }) {
  return (
    <>
      {items.map((ed) => {
        if (!ed.degree && !ed.school) return null
        return (
          <article className="rs-job" key={ed.id}>
            <div className="rs-job-top">
              <div>
                <h4 className="rs-role">{ed.degree || 'Qualification'}</h4>
                {ed.school && (
                  <p className="rs-company">
                    {ed.school}
                    {ed.location ? ` — ${ed.location}` : ''}
                  </p>
                )}
              </div>
              {ed.year && <p className="rs-dates">{ed.year}</p>}
            </div>
            <EduNotes notes={ed.notes} />
          </article>
        )
      })}
    </>
  )
}

export default function ResumePreview({ resume, template, accent, id }: Props) {
  const contact = [resume.email, resume.phone, resume.location, resume.website].filter(Boolean)
  const skills = resume.skills
    .split(/[,·\n]/)
    .map((s) => s.trim())
    .filter(Boolean)

  const languages = lines(resume.languages ?? '').map((line) => {
    const [label, ...rest] = line.split(/\s*[–—:|]\s*/)
    return { label, level: rest.join(' ') }
  })

  const interests = (resume.interests ?? '')
    .split(/[,·\n]/)
    .map((item) => item.trim())
    .filter(Boolean)

  const volunteer = resume.volunteer ?? []
  const certificates = pairs(resume.certificates ?? '')
  const awards = pairs(resume.awards ?? '')

  const name = resume.name || 'Your Name'
  const title = resume.title || 'Your target role'

  const initials =
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase() ?? '')
      .join('') || 'YN'

  const Summary = resume.summary ? (
    <section className="rs-section">
      <h3 className="rs-heading">Summary</h3>
      <p className="rs-body">{resume.summary}</p>
    </section>
  ) : null

  const ExperienceBlock = (
    <section className="rs-section">
      <h3 className="rs-heading">Experience</h3>
      <JobList jobs={resume.experience} />
    </section>
  )

  const EducationBlock = (
    <section className="rs-section">
      <h3 className="rs-heading">Education</h3>
      <EduList items={resume.education} />
    </section>
  )

  const SkillsBlock = skills.length > 0 && (
    <section className="rs-section">
      <h3 className="rs-heading">Skills</h3>
      <p className="rs-body rs-skills">{skills.join(' · ')}</p>
    </section>
  )

  const Header = (
    <header className="rs-header">
      <h2 className="rs-name">{name}</h2>
      <p className="rs-title">{title}</p>
      {contact.length > 0 && <p className="rs-contact">{contact.join('  ·  ')}</p>}
    </header>
  )

  const style = { '--accent': accent } as CSSProperties

  // Extra sections the candidate added themselves (publications, projects,
  // references…). Rendered with each layout's own heading class.
  const extraSections = (resume.customSections ?? []).filter(
    (section) => section.title.trim() || lines(section.body).length > 0,
  )

  const extras = (heading: string) => (
    <>
      {extraSections.map((section) => (
        <section className="rs-section" key={section.id}>
          <h3 className={heading}>{section.title.trim() || 'Additional information'}</h3>
          <ul className="rs-list">
            {lines(section.body).map((line, index) => (
              <li key={index}>{line}</li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )

  const extraRows = extraSections.map((section) => (
    <Fragment key={section.id}>
      <p className="ac-label">{section.title.trim() || 'Additional'}</p>
      <div className="ac-body">
        <ul className="rs-list">
          {lines(section.body).map((line, index) => (
            <li key={index}>{line}</li>
          ))}
        </ul>
      </div>
    </Fragment>
  ))

  if (template === 'modern') {
    return (
      <div className="sheet" id={id} data-template="modern" style={style}>
        <div className="rs-modern">
          <aside className="rs-rail">
            <div className="rs-rail-head">
              <h2 className="rs-name">{name}</h2>
              <p className="rs-title">{title}</p>
            </div>
            <div className="rs-section">
              <h3 className="rs-heading">Contact</h3>
              {contact.length > 0 ? (
                <ul className="rs-rail-list">
                  {contact.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="rs-body rs-muted">Add your details</p>
              )}
            </div>
            {skills.length > 0 && (
              <div className="rs-section">
                <h3 className="rs-heading">Skills</h3>
                <ul className="rs-rail-list">
                  {skills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
          <div className="rs-main">
            {Summary}
            {ExperienceBlock}
            {EducationBlock}
            {extras('rs-heading')}
          </div>
        </div>
      </div>
    )
  }

  if (template === 'elegant') {
    return (
      <div className="sheet" id={id} data-template="elegant" style={style}>
        {Header}
        <div className="rs-rule" />
        {Summary}
        {ExperienceBlock}
        {EducationBlock}
        {extras('rs-heading')}
        {SkillsBlock}
      </div>
    )
  }

  if (template === 'banner') {
    return (
      <div className="sheet" id={id} data-template="banner" style={style}>
        <div className="rs-banner">
          <div>
            <h2 className="rs-name">{name}</h2>
            <p className="rs-title">{title}</p>
          </div>
          {contact.length > 0 && (
            <ul className="rs-banner-contact">
              {contact.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </div>
        <div className="rs-banner-body">
          {Summary}
          {ExperienceBlock}
          {EducationBlock}
          {extras('rs-heading')}
          {SkillsBlock}
        </div>
      </div>
    )
  }

  if (template === 'timeline') {
    return (
      <div className="sheet" id={id} data-template="timeline" style={style}>
        {Header}
        {Summary}
        <section className="rs-section">
          <h3 className="rs-heading">Experience</h3>
          <div className="tl-list">
            {resume.experience.map((job) => {
              const bullets = lines(job.bullets)
              if (!job.role && !job.company && bullets.length === 0) return null
              return (
                <div className="tl-job" key={job.id}>
                  <p className="tl-dates">
                    {[job.start, job.end].filter(Boolean).join(' – ') || 'Dates'}
                  </p>
                  <div className="tl-body">
                    <h4 className="rs-role">{job.role || 'Role title'}</h4>
                    {job.company && (
                      <p className="rs-company">
                        {job.company}
                        {job.location ? `, ${job.location}` : ''}
                      </p>
                    )}
                    {bullets.length > 0 && (
                      <ul className="rs-list">
                        {bullets.map((bullet, i) => (
                          <li key={i}>{bullet}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
        <section className="rs-section">
          <h3 className="rs-heading">Education</h3>
          <div className="tl-list">
            {resume.education.map((ed) => {
              if (!ed.degree && !ed.school) return null
              return (
                <div className="tl-job" key={ed.id}>
                  <p className="tl-dates">{ed.year || 'Year'}</p>
                  <div className="tl-body">
                    <h4 className="rs-role">{ed.degree || 'Qualification'}</h4>
                    {ed.school && (
                      <p className="rs-company">
                        {ed.school}
                        {ed.location ? `, ${ed.location}` : ''}
                      </p>
                    )}
                    <EduNotes notes={ed.notes} />
                  </div>
                </div>
              )
            })}
          </div>
        </section>
        {extras('rs-heading')}
        {SkillsBlock}
      </div>
    )
  }

  if (template === 'minimal') {
    return (
      <div className="sheet" id={id} data-template="minimal" style={style}>
        <header className="rs-min-head">
          <h2 className="rs-name">{name}</h2>
          {contact.length > 0 && <p className="rs-min-contact">{contact.join('   /   ')}</p>}
        </header>
        {Summary}
        {ExperienceBlock}
        {EducationBlock}
        {extras('rs-heading')}
        {SkillsBlock}
      </div>
    )
  }

  if (template === 'rightbar') {
    return (
      <div className="sheet" id={id} data-template="rightbar" style={style}>
        {Header}
        <div className="rs-rb">
          <div className="rs-rb-main">
            {Summary}
            {ExperienceBlock}
            {EducationBlock}
            {extras('rs-heading')}
          </div>
          <aside className="rs-rb-side">
            {contact.length > 0 && (
              <div className="rs-section">
                <h3 className="rs-heading">Contact</h3>
                <ul className="rs-rail-list">
                  {contact.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
            {skills.length > 0 && (
              <div className="rs-section">
                <h3 className="rs-heading">Skills</h3>
                <ul className="rs-rail-list">
                  {skills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </div>
    )
  }

  if (template === 'monogram') {
    return (
      <div className="sheet" id={id} data-template="monogram" style={style}>
        <header className="rs-mono-head">
          <span className="rs-mono-badge">{initials}</span>
          <div>
            <h2 className="rs-name">{name}</h2>
            <p className="rs-title">{title}</p>
          </div>
        </header>
        {contact.length > 0 && (
          <p className="rs-mono-contact">{contact.join('   ·   ')}</p>
        )}
        {Summary}
        {ExperienceBlock}
        {EducationBlock}
        {extras('rs-heading')}
        {SkillsBlock}
      </div>
    )
  }

  if (template === 'academic') {
    return (
      <div className="sheet" id={id} data-template="academic" style={style}>
        <header className="rs-header rs-ac-head">
          <h2 className="rs-name">{name}</h2>
          <p className="rs-title">{title}</p>
          {contact.length > 0 && <p className="rs-contact">{contact.join('  ·  ')}</p>}
        </header>
        <div className="ac-grid">
          {resume.summary && (
            <>
              <p className="ac-label">Profile</p>
              <div className="ac-body">
                <p className="rs-body">{resume.summary}</p>
              </div>
            </>
          )}
          <p className="ac-label">Appointments</p>
          <div className="ac-body">
            <JobList jobs={resume.experience} />
          </div>
          <p className="ac-label">Education</p>
          <div className="ac-body">
            <EduList items={resume.education} />
          </div>
          {extraRows}
          {skills.length > 0 && (
            <>
              <p className="ac-label">Areas</p>
              <div className="ac-body">
                <p className="rs-body">{skills.join(' · ')}</p>
              </div>
            </>
          )}
        </div>
      </div>
    )
  }

  if (template === 'profile') {
    return (
      <div className="sheet" id={id} data-template="profile" style={style}>
        <header className="pf-head">
          <div className="pf-namebox">
            <h2 className="rs-name">{name}</h2>
          </div>
          <p className="rs-title">{title}</p>
        </header>
        <div className="pf-body">
          <div className="pf-main">
            {resume.summary && (
              <section className="rs-section">
                <h3 className="pf-h">Professional summary</h3>
                <p className="rs-body">{resume.summary}</p>
              </section>
            )}
            <section className="rs-section">
              <h3 className="pf-h">Work experience</h3>
              {resume.experience.map((job) => {
                const bullets = lines(job.bullets)
                if (!job.role && !job.company && bullets.length === 0) return null
                return (
                  <article className="pf-job" key={job.id}>
                    <div className="pf-job-top">
                      <h4 className="rs-role">{job.role || 'Role title'}</h4>
                      {(job.start || job.end) && (
                        <p className="rs-dates">
                          {[job.start, job.end].filter(Boolean).join(' – ')}
                        </p>
                      )}
                    </div>
                    {job.company && (
                      <p className="rs-company">
                        {job.company}
                        {job.location ? ` · ${job.location}` : ''}
                      </p>
                    )}
                    {bullets.length > 0 && (
                      <ul className="rs-list">
                        {bullets.map((bullet, i) => (
                          <li key={i}>{bullet}</li>
                        ))}
                      </ul>
                    )}
                  </article>
                )
              })}
            </section>
            {resume.education.some((ed) => ed.degree || ed.school) && (
              <section className="rs-section">
                <h3 className="pf-h">Education</h3>
                {resume.education.map((ed) => {
                  if (!ed.degree && !ed.school) return null
                  return (
                    <article className="pf-job" key={ed.id}>
                      <div className="pf-job-top">
                        <h4 className="rs-role">{ed.degree || 'Qualification'}</h4>
                        {ed.year && <p className="rs-dates">{ed.year}</p>}
                      </div>
                      {ed.school && (
                        <p className="rs-company">
                          {ed.school}
                          {ed.location ? ` · ${ed.location}` : ''}
                        </p>
                      )}
                      <EduNotes notes={ed.notes} />
                    </article>
                  )
                })}
              </section>
            )}
            {extras('pf-h')}
          </div>
          <aside className="pf-side">
            {contact.length > 0 && (
              <section className="rs-section">
                <h3 className="pf-h">Contact</h3>
                <ul className="pf-contact">
                  {contact.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            )}
            {languages.length > 0 && (
              <section className="rs-section">
                <h3 className="pf-h">Languages</h3>
                <ul className="pf-langs">
                  {languages.map((item) => (
                    <li key={item.label}>
                      <span>{item.label}</span>
                      {item.level && <span className="pf-lang-level">{item.level}</span>}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {skills.length > 0 && (
              <section className="rs-section">
                <h3 className="pf-h">Skills</h3>
                <ul className="pf-skills">
                  {skills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              </section>
            )}
            {interests.length > 0 && (
              <section className="rs-section">
                <h3 className="pf-h">Interests</h3>
                <ul className="pf-interests">
                  {interests.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>
      </div>
    )
  }

  if (template === 'slate') {
    return (
      <div className="sheet" id={id} data-template="slate" style={style}>
        <header className="sl-head">
          <span className="sl-mono">{initials}</span>
          <h2 className="rs-name">{name}</h2>
        </header>
        <div className="sl-body">
          <aside className="sl-rail">
            {contact.length > 0 && (
              <Block label="Contact" heading="sl-h">
                <ContactList items={contact} />
              </Block>
            )}
            {languages.length > 0 && (
              <Block label="Languages" heading="sl-h">
                <LangList items={languages} />
              </Block>
            )}
            {skills.length > 0 && (
              <Block label="Skills" heading="sl-h">
                <Bars items={skills} />
              </Block>
            )}
            {interests.length > 0 && (
              <Block label="Interests" heading="sl-h">
                <ul className="rs-bullet-list">
                  {interests.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </Block>
            )}
          </aside>
          <div className="sl-main">
            {resume.summary && (
              <Block label="Professional summary">
                <p className="rs-body">{resume.summary}</p>
              </Block>
            )}
            <Block label="Work experience">
              <JobList jobs={resume.experience} />
            </Block>
            {volunteer.length > 0 && (
              <Block label="Volunteer experience">
                <JobList jobs={volunteer} />
              </Block>
            )}
            <Block label="Education">
              <EduList items={resume.education} />
            </Block>
            {extras('sl-h')}
          </div>
        </div>
      </div>
    )
  }

  if (template === 'index' || template === 'column') {
    return (
      <div className="sheet" id={id} data-template={template} style={style}>
        <header className="ix-head">
          <h2 className="rs-name">{name}</h2>
          <p className="ix-rolebar">{title}</p>
          {contact.length > 0 && (
            <ul className="ix-contact">
              {contact.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </header>
        <div className="ix-body">
          <div className="ix-main">
            {resume.summary && (
              <Block label="Professional summary" heading="ix-h">
                <p className="rs-body">{resume.summary}</p>
              </Block>
            )}
            <Block label="Work experience" heading="ix-h">
              <JobList jobs={resume.experience} />
            </Block>
            {volunteer.length > 0 && (
              <Block label="Volunteer experience" heading="ix-h">
                <JobList jobs={volunteer} />
              </Block>
            )}
            {template === 'column' &&
              resume.education.some((ed) => ed.degree || ed.school) && (
                <Block label="Education" heading="ix-h">
                  <EduList items={resume.education} />
                </Block>
              )}
            {template === 'column' && skills.length > 0 && (
              <Block label="Skills" heading="ix-h">
                <p className="rs-body">{skills.join(' · ')}</p>
              </Block>
            )}
            {extras('ix-h')}
          </div>
          {template === 'index' && (
            <aside className="ix-side">
              {skills.length > 0 && (
                <Block label="Skills" heading="ix-h">
                  <ul className="rs-bullet-list">
                    {skills.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                </Block>
              )}
              {languages.length > 0 && (
                <Block label="Languages" heading="ix-h">
                  <LangList items={languages} />
                </Block>
              )}
              {resume.education.some((ed) => ed.degree || ed.school) && (
                <Block label="Education" heading="ix-h">
                  {resume.education.map((ed) => (
                    <div className="rs-cert" key={ed.id}>
                      <p className="rs-cert-name">{ed.school || ed.degree}</p>
                      <p className="rs-cert-detail">
                        {[ed.degree, ed.year].filter(Boolean).join(' · ')}
                      </p>
                      <EduNotes notes={ed.notes} />
                    </div>
                  ))}
                </Block>
              )}
              {certificates.length > 0 && (
                <Block label="Certificates" heading="ix-h">
                  <CertList items={certificates} />
                </Block>
              )}
              {awards.length > 0 && (
                <Block label="Awards" heading="ix-h">
                  <CertList items={awards} />
                </Block>
              )}
            </aside>
          )}
        </div>
      </div>
    )
  }

  if (template === 'notice') {
    return (
      <div className="sheet" id={id} data-template="notice" style={style}>
        <header className="nt-head">
          <h2 className="rs-name">{name}</h2>
          <p className="nt-role">{title}</p>
        </header>
        <div className="nt-top">
          <aside className="nt-side">
            <h3 className="nt-h">Contact</h3>
            {contact.length > 0 ? (
              <ul className="nt-contact">
                {contact.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="rs-body rs-muted">Add your details</p>
            )}
          </aside>
          <div>
            {resume.summary && (
              <>
                <h3 className="nt-h">Professional summary</h3>
                <p className="rs-body">{resume.summary}</p>
              </>
            )}
          </div>
        </div>
        <section className="rs-section">
          <h3 className="nt-h">Work experience</h3>
          <JobList jobs={resume.experience} />
        </section>
        {volunteer.length > 0 && (
          <section className="rs-section">
            <h3 className="nt-h">Volunteer experience</h3>
            <JobList jobs={volunteer} />
          </section>
        )}
        {resume.education.some((ed) => ed.degree || ed.school) && (
          <section className="rs-section">
            <h3 className="nt-h">Education</h3>
            <EduList items={resume.education} />
          </section>
        )}
        {skills.length > 0 && (
          <section className="rs-section">
            <h3 className="nt-h">Skills</h3>
            <p className="rs-body">{skills.join(' · ')}</p>
          </section>
        )}
        {extras('nt-h')}
      </div>
    )
  }

  if (template === 'ledger') {
    return (
      <div className="sheet" id={id} data-template="ledger" style={style}>
        <header className="lg-head">
          <div className="lg-box">
            <h2 className="rs-name">{name}</h2>
            <p className="rs-title">{title}</p>
          </div>
        </header>
        <div className="lg-body">
          <aside className="lg-side">
            {contact.length > 0 && (
              <Block label="Contact" heading="lg-h">
                <ContactList items={contact} />
              </Block>
            )}
            {skills.length > 0 && (
              <Block label="Skills" heading="lg-h">
                <ul className="rs-bullet-list">
                  {skills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              </Block>
            )}
            {languages.length > 0 && (
              <Block label="Languages" heading="lg-h">
                <LangList items={languages} />
              </Block>
            )}
            {resume.education.some((ed) => ed.degree || ed.school) && (
              <Block label="Education" heading="lg-h">
                {resume.education.map((ed) => (
                  <div className="rs-cert" key={ed.id}>
                    <p className="rs-cert-name">{ed.school || ed.degree}</p>
                    <p className="rs-cert-detail">
                      {[ed.degree, ed.year].filter(Boolean).join(' · ')}
                    </p>
                    <EduNotes notes={ed.notes} />
                  </div>
                ))}
              </Block>
            )}
            {certificates.length > 0 && (
              <Block label="Certificates" heading="lg-h">
                <CertList items={certificates} />
              </Block>
            )}
            {awards.length > 0 && (
              <Block label="Awards" heading="lg-h">
                <CertList items={awards} />
              </Block>
            )}
          </aside>
          <div className="lg-main">
            {resume.summary && (
              <Block label="Professional summary" heading="lg-mh">
                <p className="rs-body">{resume.summary}</p>
              </Block>
            )}
            <Block label="Work experience" heading="lg-mh">
              <JobList jobs={resume.experience} />
            </Block>
            {volunteer.length > 0 && (
              <Block label="Volunteer experience" heading="lg-mh">
                <JobList jobs={volunteer} />
              </Block>
            )}
            {extras('lg-mh')}
          </div>
        </div>
      </div>
    )
  }

  if (template === 'gatefold') {
    const words = name.split(/\s+/).filter(Boolean)
    return (
      <div className="sheet" id={id} data-template="gatefold" style={style}>
        <div className="gf">
          <aside className="gf-side">
            <span className="gf-mono">{initials}</span>
            <h2 className="gf-name">
              <span>{words[0]}</span>
              {words.length > 1 && <span>{words.slice(1).join(' ')}</span>}
            </h2>
            {contact.length > 0 && (
              <Block label="Contact" heading="gf-h">
                <ContactList items={contact} />
              </Block>
            )}
          </aside>
          <div className="gf-main">
            {resume.summary && (
              <Block label="Professional summary" heading="gf-h">
                <p className="rs-body">{resume.summary}</p>
              </Block>
            )}
            <Block label="Work experience" heading="gf-h">
              <JobList jobs={resume.experience} />
            </Block>
            {volunteer.length > 0 && (
              <Block label="Volunteer experience" heading="gf-h">
                <JobList jobs={volunteer} />
              </Block>
            )}
            {resume.education.some((ed) => ed.degree || ed.school) && (
              <Block label="Education" heading="gf-h">
                <EduList items={resume.education} />
              </Block>
            )}
            {extras('gf-h')}
            {skills.length > 0 && (
              <Block label="Skills" heading="gf-h">
                <ul className="gf-chips">
                  {skills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              </Block>
            )}
          </div>
        </div>
      </div>
    )
  }

  if (template === 'signature') {
    const words = name.split(/\s+/).filter(Boolean)
    return (
      <div className="sheet" id={id} data-template="signature" style={style}>
        <header className="sg-head">
          <div>
            <h2 className="sg-name">
              <span>{words[0]}</span>
              {words.length > 1 && <span>{words.slice(1).join(' ')}</span>}
            </h2>
            <p className="sg-role">{title}</p>
          </div>
          {contact.length > 0 && (
            <ul className="sg-contact">
              {contact.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </header>
        {resume.summary && (
          <Block label="Professional summary" heading="sg-h">
            <p className="rs-body">{resume.summary}</p>
          </Block>
        )}
        <Block label="Work experience" heading="sg-h">
          <JobList jobs={resume.experience} />
        </Block>
        {volunteer.length > 0 && (
          <Block label="Volunteer experience" heading="sg-h">
            <JobList jobs={volunteer} />
          </Block>
        )}
        {resume.education.some((ed) => ed.degree || ed.school) && (
          <Block label="Education" heading="sg-h">
            <EduList items={resume.education} />
          </Block>
        )}
        {extras('sg-h')}
        {skills.length > 0 && (
          <Block label="Skills" heading="sg-h">
            <p className="rs-body">{skills.join(' · ')}</p>
          </Block>
        )}
      </div>
    )
  }

  if (template === 'stripe') {
    return (
      <div className="sheet" id={id} data-template="stripe" style={style}>
        <h2 className="st-name">{name}</h2>
        {contact.length > 0 && (
          <ul className="st-strip">
            {contact.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
        {resume.summary && (
          <Block label="Professional summary" heading="st-h">
            <p className="rs-body">{resume.summary}</p>
          </Block>
        )}
        {skills.length > 0 && (
          <Block label="Skills" heading="st-h">
            <ul className="st-skills">
              {skills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </Block>
        )}
        <Block label="Work experience" heading="st-h">
          <JobList jobs={resume.experience} />
        </Block>
        {volunteer.length > 0 && (
          <Block label="Volunteer experience" heading="st-h">
            <JobList jobs={volunteer} />
          </Block>
        )}
        {resume.education.some((ed) => ed.degree || ed.school) && (
          <Block label="Education" heading="st-h">
            <EduList items={resume.education} />
          </Block>
        )}
        {extras('st-h')}
        {certificates.length > 0 && (
          <Block label="Certificates" heading="st-h">
            <CertList items={certificates} />
          </Block>
        )}
      </div>
    )
  }

  return (
    <div className="sheet" id={id} data-template={template} style={style}>
      {Header}
      {template === 'compact' && <div className="rs-compact-rule" />}
      {Summary}
      {ExperienceBlock}
      {EducationBlock}
      {extras('rs-heading')}
      {SkillsBlock}
    </div>
  )
}
