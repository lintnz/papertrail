import type { CSSProperties } from 'react'
import { accentText, inkOn } from '../ink'
import type { TemplateId } from '../resume'

export type Letter = {
  name: string
  email: string
  phone: string
  company: string
  manager: string
  role: string
  body: string
  closing: string
}

export const emptyLetter: Letter = {
  name: '',
  email: '',
  phone: '',
  company: '',
  manager: '',
  role: '',
  body: '',
  closing: 'Sincerely,',
}

type Props = { letter: Letter; accent: string; template?: TemplateId; id?: string }

export default function LetterPreview({ letter, accent, template = 'classic', id }: Props) {
  const today = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
  const paragraphs = letter.body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)

  const name = letter.name || 'Your Name'
  const words = name.split(/\s+/).filter(Boolean)
  const initials =
    words
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase() ?? '')
      .join('') || 'YN'
  const contact = [letter.email, letter.phone].filter(Boolean)
  const contactItems = contact.length ? contact : ['your.email@example.com', '(000) 000-0000']

  return (
    <div
      className="sheet letter-sheet"
      id={id}
      data-letter={template}
      style={
        {
          '--accent': accent,
          '--accent-ink': accentText(accent),
          '--on-accent': inkOn(accent),
        } as CSSProperties
      }
    >
      <header className="lt-head">
        <span className="lt-mono" aria-hidden="true">
          {initials}
        </span>
        <div className="lt-id">
          <h2 className="rs-name">
            {template === 'signature' && words.length > 1 ? (
              <>
                <span>{words[0]}</span>
                <span>{words.slice(1).join(' ')}</span>
              </>
            ) : (
              name
            )}
          </h2>
        </div>
        <ul className="lt-contact">
          {contactItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </header>
      <div className="lt-rule" />
      <p className="lt-date">{today}</p>
      <p className="lt-greeting">
        {letter.manager ? `Dear ${letter.manager},` : 'Dear Hiring Manager,'}
      </p>
      <p className="lt-subject">
        Re: {letter.role || 'the role'} — {letter.company || 'your team'}
      </p>
      {paragraphs.length > 0 ? (
        paragraphs.map((p, i) => (
          <p className="lt-para" key={i}>
            {p}
          </p>
        ))
      ) : (
        <p className="lt-para rs-muted">
          Write two or three short paragraphs here. Say what you do, give one
          concrete result, and explain why this team in particular.
        </p>
      )}
      <div className="lt-sign">
        <p className="lt-close">{letter.closing || 'Sincerely,'}</p>
        <p className="lt-sign-name">{name}</p>
      </div>
    </div>
  )
}
