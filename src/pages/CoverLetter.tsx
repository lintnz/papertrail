import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import LetterPreview, { emptyLetter, type Letter } from '../components/LetterPreview'
import AccountSave from '../components/AccountSave'
import { getDocument, type SavedDocument } from '../documents'
import Thumb from '../components/Thumb'
import { downloadLetterDocx } from '../docxExport'
import { accents, letterTemplates, type TemplateId } from '../resume'

const KEY = 'papertrail.letter.v1'
const LAYOUT_KEY = 'papertrail.letter.layout.v1'

type LetterDoc = { letter: Letter; template: TemplateId; accent: string }

const sample: Letter = {
  name: 'Amara Osei',
  email: 'amara.osei@example.com',
  phone: '(415) 555-0134',
  company: 'Halcyon Health',
  manager: 'Jordan Whitfield',
  role: 'Senior Product Designer',
  body: `I design internal tools, which means I spend most of my time watching people work around software rather than with it. At Northwind Logistics I rebuilt the dispatch console used by more than 900 coordinators; route setup dropped from eleven minutes to four, and support tickets about the console fell by a third in the following quarter.

What draws me to Halcyon is the constraint: clinical scheduling has no room for a clever interaction that saves a second and costs a mistake. I would rather ship four screens that nurses trust than a polished flow they avoid.

I have led discovery, prototyping, and design-system work alongside engineering teams of three to nine, and I am comfortable being the person who asks the inconvenient question in week one. I would welcome the chance to do that here.`,
  closing: 'Sincerely,',
}

export default function CoverLetter() {
  const [params, setParams] = useSearchParams()
  const [letter, setLetter] = useState<Letter>(() => {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) return { ...emptyLetter, ...(JSON.parse(raw) as Partial<Letter>) }
    } catch {
      /* ignore */
    }
    return emptyLetter
  })
  const [accent, setAccent] = useState(accents[0].value)
  const [template, setTemplate] = useState<TemplateId>(() => {
    try {
      const raw = localStorage.getItem(LAYOUT_KEY)
      if (raw && letterTemplates.some((item) => item.id === raw)) return raw as TemplateId
    } catch {
      /* ignore */
    }
    return 'classic'
  })
  const [buildingDocx, setBuildingDocx] = useState(false)
  const [docxError, setDocxError] = useState('')
  const [docId, setDocId] = useState<string | null>(null)
  const [docTitle, setDocTitle] = useState('')
  const loadedDoc = useRef<string | null>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify(letter))
      } catch {
        /* ignore */
      }
    }, 350)
    return () => window.clearTimeout(timer)
  }, [letter])

  useEffect(() => {
    try {
      localStorage.setItem(LAYOUT_KEY, template)
    } catch {
      /* ignore */
    }
  }, [template])

  // ?doc=<id> opens a letter that lives on the account.
  useEffect(() => {
    const id = params.get('doc')
    if (!id || loadedDoc.current === id) return
    loadedDoc.current = id
    let alive = true
    getDocument<LetterDoc>(id)
      .then((doc) => {
        if (!alive || !doc) return
        const payload = doc.data
        setLetter({ ...emptyLetter, ...(payload?.letter ?? {}) })
        if (payload?.template && letterTemplates.some((item) => item.id === payload.template)) {
          setTemplate(payload.template)
        }
        if (payload?.accent && accents.some((ink) => ink.value === payload.accent)) {
          setAccent(payload.accent)
        }
        setDocId(doc.id)
        setDocTitle(doc.title)
      })
      .catch(() => undefined)
    return () => {
      alive = false
    }
  }, [params])

  const handleSaved = (doc: SavedDocument) => {
    loadedDoc.current = doc.id
    setDocId(doc.id)
    setDocTitle(doc.title)
    const next = new URLSearchParams(params)
    next.set('doc', doc.id)
    setParams(next, { replace: true })
  }

  const set = <K extends keyof Letter>(key: K, value: Letter[K]) =>
    setLetter((prev) => ({ ...prev, [key]: value }))

  const saveDocx = async () => {
    setDocxError('')
    setBuildingDocx(true)
    try {
      await downloadLetterDocx(letter, accent)
    } catch {
      setDocxError("Couldn't build the Word file. Please try again.")
    } finally {
      setBuildingDocx(false)
    }
  }

  return (
    <div className="builder">
      <div className="builder-bar">
        <div className="shell builder-bar-inner">
          <div>
            <p className="eyebrow">Cover letter</p>
            <h1 className="builder-title">Write the companion page</h1>
          </div>
          <div className="builder-bar-actions">
            <span className="save-state">Saves as you type</span>
            <AccountSave
              kind="letter"
              data={{ letter, template, accent }}
              docId={docId}
              docTitle={docTitle}
              fallbackTitle={letter.name.trim() ? `${letter.name.trim()} — cover letter` : 'Untitled cover letter'}
              onSaved={handleSaved}
            />
            {docxError && (
              <span className="docx-error" role="status">
                {docxError}
              </span>
            )}
            <button className="btn btn-ghost btn-sm" onClick={() => setLetter(sample)}>
              Load sample
            </button>
            <button className="btn btn-ghost btn-sm" onClick={saveDocx} disabled={buildingDocx}>
              {buildingDocx ? 'Building…' : 'Download DOCX'}
            </button>
            <button className="btn btn-solid btn-sm" onClick={() => window.print()}>
              Download PDF
            </button>
          </div>
        </div>
      </div>

      <div className="shell builder-grid">
        <div className="editor">
          <section className="card">
            <div className="card-head">
              <h2>Letterhead</h2>
              <p>Match the name and contact line from your resume.</p>
            </div>
            <div className="field-grid">
              <label className="field">
                <span className="field-label">Full name</span>
                <input className="input" value={letter.name} onChange={(e) => set('name', e.target.value)} placeholder="Amara Osei" />
              </label>
              <label className="field">
                <span className="field-label">Email</span>
                <input className="input" value={letter.email} onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" />
              </label>
              <label className="field">
                <span className="field-label">Phone</span>
                <input className="input" value={letter.phone} onChange={(e) => set('phone', e.target.value)} placeholder="(000) 000-0000" />
              </label>
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <h2>The application</h2>
              <p>Who it is for, and which role.</p>
            </div>
            <div className="field-grid">
              <label className="field">
                <span className="field-label">Company</span>
                <input className="input" value={letter.company} onChange={(e) => set('company', e.target.value)} placeholder="Halcyon Health" />
              </label>
              <label className="field">
                <span className="field-label">Role</span>
                <input className="input" value={letter.role} onChange={(e) => set('role', e.target.value)} placeholder="Senior Product Designer" />
              </label>
              <label className="field">
                <span className="field-label">Hiring manager</span>
                <input className="input" value={letter.manager} onChange={(e) => set('manager', e.target.value)} placeholder="Jordan Whitfield" />
                <span className="field-hint">Leave blank to address the role instead.</span>
              </label>
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <h2>Body</h2>
              <p>Three short paragraphs. Blank line between each.</p>
            </div>
            <label className="field field-wide">
              <span className="field-label">Letter body</span>
              <textarea
                className="input textarea"
                rows={12}
                value={letter.body}
                onChange={(e) => set('body', e.target.value)}
                placeholder="Open with a specific result. Then say why this team. Close with what you would do first."
              />
            </label>
            <label className="field">
              <span className="field-label">Sign-off</span>
              <input className="input" value={letter.closing} onChange={(e) => set('closing', e.target.value)} placeholder="Sincerely," />
            </label>
          </section>
        </div>

        <aside className="preview-pane">
          <div className="preview-tools">
            <div className="tool-group">
              <span className="tool-label">Design</span>
              <div className="seg">
                {letterTemplates.map((item) => (
                  <button
                    key={item.id}
                    className={`seg-btn${template === item.id ? ' is-active' : ''}`}
                    onClick={() => setTemplate(item.id)}
                    title={item.tagline}
                  >
                    {item.name.replace('The ', '')}
                  </button>
                ))}
              </div>
            </div>
            <div className="tool-group">
              <span className="tool-label">Ink</span>
              <div className="ink-row ink-row-compact">
                {accents.map((ink) => (
                  <button
                    key={ink.value}
                    className={`ink${accent === ink.value ? ' is-active' : ''}`}
                    style={{ background: ink.value }}
                    onClick={() => setAccent(ink.value)}
                    aria-label={ink.name}
                    title={ink.name}
                  />
                ))}
              </div>
            </div>
          </div>
          <div className="preview-stage">
            <Thumb maxScale={0.9}>
              <LetterPreview
                letter={letter}
                accent={accent}
                template={template}
                id="letter-sheet"
              />
            </Thumb>
          </div>
          <p className="preview-hint">
            Prints to A4. Pick the design that matches your resume template, then the same accent ink.
          </p>
        </aside>
      </div>
    </div>
  )
}
