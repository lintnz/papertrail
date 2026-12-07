import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ResumePreview from '../components/ResumePreview'
import Thumb from '../components/Thumb'
import AccountSave from '../components/AccountSave'
import { getDocument, type SavedDocument } from '../documents'
import { buildPrintPages, clearPrintPages, resumePageCount } from '../printPages'
import { downloadResumeDocx } from '../docxExport'
import {
  accents,
  emptyResume,
  sampleResume,
  templates,
  type CustomSection,
  type Education,
  type Experience,
  type Resume,
  type TemplateId,
} from '../resume'

const KEY = 'papertrail.resume.v1'

type Saved = { resume: Resume; template: TemplateId; accent: string }

function isTemplate(value: string | null): value is TemplateId {
  return templates.some((t) => t.id === value)
}

function loadSaved(params: URLSearchParams): Saved {
  let base: Saved = {
    resume: emptyResume,
    template: 'classic',
    accent: accents[0].value,
  }
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Saved>
      if (parsed.resume) {
        base = {
          resume: { ...emptyResume, ...parsed.resume },
          template: parsed.template ?? base.template,
          accent: parsed.accent ?? base.accent,
        }
      }
    }
  } catch {
    /* ignore unreadable storage */
  }

  const tp = params.get('template')
  const ac = params.get('accent')
  if (isTemplate(tp)) base.template = tp
  if (ac && accents.some((ink) => ink.value === ac)) base.accent = ac
  return base
}

type FieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  hint?: string
  wide?: boolean
}

function Field({ label, value, onChange, placeholder, hint, wide }: FieldProps) {
  return (
    <label className={`field${wide ? ' field-wide' : ''}`}>
      <span className="field-label">{label}</span>
      <input
        className="input"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  )
}

export default function Builder() {
  const [params, setParams] = useSearchParams()
  const initial = useRef(loadSaved(params))
  const [resume, setResume] = useState<Resume>(initial.current.resume)
  const [template, setTemplate] = useState<TemplateId>(initial.current.template)
  const [accent, setAccent] = useState(initial.current.accent)
  const [savedAt, setSavedAt] = useState('')
  const [docId, setDocId] = useState<string | null>(null)
  const [docTitle, setDocTitle] = useState('')
  const loadedDoc = useRef<string | null>(null)
  const [pageCount, setPageCount] = useState(1)
  const [buildingDocx, setBuildingDocx] = useState(false)
  const [docxError, setDocxError] = useState('')
  const measureRef = useRef<HTMLDivElement>(null)
  const pagesRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const payload: Saved = { resume, template, accent }
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify(payload))
        setSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
      } catch {
        /* storage full or blocked */
      }
    }, 350)
    return () => window.clearTimeout(timer)
  }, [resume, template, accent])

  // The header menu and the gallery link to ?template=…&accent=…, which also has
  // to switch the open builder, not just a fresh mount.
  useEffect(() => {
    const nextTemplate = params.get('template')
    const nextAccent = params.get('accent')
    if (isTemplate(nextTemplate)) setTemplate(nextTemplate)
    if (nextAccent && accents.some((ink) => ink.value === nextAccent)) setAccent(nextAccent)
  }, [params])

  // ?doc=<id> opens a document that lives on the account instead of the draft.
  useEffect(() => {
    const id = params.get('doc')
    if (!id || loadedDoc.current === id) return
    loadedDoc.current = id
    let alive = true
    getDocument<Saved>(id)
      .then((doc) => {
        if (!alive || !doc) return
        const payload = doc.data
        setResume({ ...emptyResume, ...(payload?.resume ?? {}) })
        if (payload?.template && isTemplate(payload.template)) setTemplate(payload.template)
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

  // Keep the page count beside the preview honest, including after late fonts.
  useEffect(() => {
    let cancelled = false
    const measure = () => {
      const host = measureRef.current
      if (!host || cancelled) return
      setPageCount(resumePageCount(host, template))
    }
    const timer = window.setTimeout(measure, 250)
    document.fonts.ready.then(measure).catch(() => undefined)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [resume, template, accent])

  const saveDocx = async () => {
    setDocxError('')
    setBuildingDocx(true)
    try {
      await downloadResumeDocx(resume, accent)
    } catch {
      setDocxError("Couldn't build the Word file. Please try again.")
    } finally {
      setBuildingDocx(false)
    }
  }

  const printResume = () => {
    const host = measureRef.current
    const pages = pagesRef.current
    if (host && pages) setPageCount(buildPrintPages(host, pages, template))
    window.print()
  }

  useEffect(() => {
    const before = () => {
      const host = measureRef.current
      const pages = pagesRef.current
      if (host && pages) buildPrintPages(host, pages, template)
    }
    const after = () => clearPrintPages(pagesRef.current)
    window.addEventListener('beforeprint', before)
    window.addEventListener('afterprint', after)
    return () => {
      window.removeEventListener('beforeprint', before)
      window.removeEventListener('afterprint', after)
      clearPrintPages(pagesRef.current)
    }
  }, [template])

  const set = <K extends keyof Resume>(key: K, value: Resume[K]) =>
    setResume((prev) => ({ ...prev, [key]: value }))

  const patchExperience = (id: string, patch: Partial<Experience>) =>
    setResume((prev) => ({
      ...prev,
      experience: prev.experience.map((job) => (job.id === id ? { ...job, ...patch } : job)),
    }))

  const patchEducation = (id: string, patch: Partial<Education>) =>
    setResume((prev) => ({
      ...prev,
      education: prev.education.map((ed) => (ed.id === id ? { ...ed, ...patch } : ed)),
    }))

  const addExperience = () =>
    setResume((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        { id: `e${Date.now()}`, role: '', company: '', location: '', start: '', end: '', bullets: '' },
      ],
    }))

  const removeExperience = (id: string) =>
    setResume((prev) => ({
      ...prev,
      experience: prev.experience.filter((job) => job.id !== id),
    }))

  const patchVolunteer = (id: string, patch: Partial<Experience>) =>
    setResume((prev) => ({
      ...prev,
      volunteer: (prev.volunteer ?? []).map((job) =>
        job.id === id ? { ...job, ...patch } : job,
      ),
    }))

  const addVolunteer = () =>
    setResume((prev) => ({
      ...prev,
      volunteer: [
        ...(prev.volunteer ?? []),
        { id: `v${Date.now()}`, role: '', company: '', location: '', start: '', end: '', bullets: '' },
      ],
    }))

  const removeVolunteer = (id: string) =>
    setResume((prev) => ({
      ...prev,
      volunteer: (prev.volunteer ?? []).filter((job) => job.id !== id),
    }))

  const addEducation = () =>
    setResume((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        { id: `ed${Date.now()}`, degree: '', school: '', location: '', year: '', notes: '' },
      ],
    }))

  const removeEducation = (id: string) =>
    setResume((prev) => ({
      ...prev,
      education: prev.education.filter((ed) => ed.id !== id),
    }))

  const addCustomSection = () =>
    setResume((prev) => ({
      ...prev,
      customSections: [
        ...(prev.customSections ?? []),
        { id: `cs${Date.now()}`, title: '', body: '' },
      ],
    }))

  const patchCustomSection = (id: string, patch: Partial<CustomSection>) =>
    setResume((prev) => ({
      ...prev,
      customSections: (prev.customSections ?? []).map((section) =>
        section.id === id ? { ...section, ...patch } : section,
      ),
    }))

  const removeCustomSection = (id: string) =>
    setResume((prev) => ({
      ...prev,
      customSections: (prev.customSections ?? []).filter((section) => section.id !== id),
    }))

  const loadSample = () => setResume(sampleResume)

  const clearAll = () => {
    if (window.confirm('Clear everything and start from a blank page?')) {
      setResume(emptyResume)
    }
  }

  return (
    <div className="builder">
      <div className="builder-bar">
        <div className="shell builder-bar-inner">
          <div>
            <p className="eyebrow">Resume builder</p>
            <h1 className="builder-title">Compose the page</h1>
          </div>
          <div className="builder-bar-actions">
            <span className="save-state">{savedAt ? `Saved ${savedAt}` : 'Saves as you type'}</span>
            <AccountSave
              kind="resume"
              data={{ resume, template, accent }}
              docId={docId}
              docTitle={docTitle}
              fallbackTitle={resume.name.trim() || 'Untitled resume'}
              onSaved={handleSaved}
            />
            {docxError && (
              <span className="docx-error" role="status">
                {docxError}
              </span>
            )}
            <button className="btn btn-ghost btn-sm" onClick={loadSample}>
              Load sample
            </button>
            <button className="btn btn-ghost btn-sm" onClick={clearAll}>
              Start over
            </button>
            <button className="btn btn-ghost btn-sm" onClick={saveDocx} disabled={buildingDocx}>
              {buildingDocx ? 'Building…' : 'Download DOCX'}
            </button>
            <button className="btn btn-solid btn-sm" onClick={printResume}>
              Download PDF
            </button>
          </div>
        </div>
      </div>

      <div className="shell builder-grid">
        <div className="editor">
          <section className="card">
            <div className="card-head">
              <h2>Your details</h2>
              <p>How you appear at the top of the page.</p>
            </div>
            <div className="field-grid">
              <Field label="Full name" value={resume.name} onChange={(v) => set('name', v)} placeholder="Amara Osei" />
              <Field label="Target role" value={resume.title} onChange={(v) => set('title', v)} placeholder="Senior Product Designer" />
              <Field label="Email" value={resume.email} onChange={(v) => set('email', v)} placeholder="you@example.com" />
              <Field label="Phone" value={resume.phone} onChange={(v) => set('phone', v)} placeholder="(000) 000-0000" />
              <Field label="Location" value={resume.location} onChange={(v) => set('location', v)} placeholder="City, State" />
              <Field label="Website or portfolio" value={resume.website} onChange={(v) => set('website', v)} placeholder="yoursite.com" />
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <h2>Summary</h2>
              <p>Two or three sentences. What you do, at what level, with one proof point.</p>
            </div>
            <label className="field field-wide">
              <span className="field-label">Professional summary</span>
              <textarea
                className="input textarea"
                rows={4}
                value={resume.summary}
                onChange={(e) => set('summary', e.target.value)}
                placeholder="Product designer with eight years spent turning tangled internal tools into software people finish their work in…"
              />
            </label>
          </section>

          <section className="card">
            <div className="card-head">
              <h2>Experience</h2>
              <p>Newest first. One achievement per line, with a number where you can find one.</p>
            </div>

            {resume.experience.map((job, index) => (
              <div className="entry" key={job.id}>
                <div className="entry-head">
                  <span className="entry-index">Role {index + 1}</span>
                  {resume.experience.length > 1 && (
                    <button className="text-btn" onClick={() => removeExperience(job.id)}>
                      Remove
                    </button>
                  )}
                </div>
                <div className="field-grid">
                  <Field label="Job title" value={job.role} onChange={(v) => patchExperience(job.id, { role: v })} placeholder="Product Designer" />
                  <Field label="Company" value={job.company} onChange={(v) => patchExperience(job.id, { company: v })} placeholder="Northwind" />
                  <Field label="Location" value={job.location} onChange={(v) => patchExperience(job.id, { location: v })} placeholder="Oakland, CA" />
                  <Field label="Start" value={job.start} onChange={(v) => patchExperience(job.id, { start: v })} placeholder="2021" />
                  <Field label="End" value={job.end} onChange={(v) => patchExperience(job.id, { end: v })} placeholder="Present" />
                </div>
                <label className="field field-wide">
                  <span className="field-label">Achievements — one per line</span>
                  <textarea
                    className="input textarea"
                    rows={4}
                    value={job.bullets}
                    onChange={(e) => patchExperience(job.id, { bullets: e.target.value })}
                    placeholder={'Rebuilt the dispatch console, cutting setup from 11 minutes to 4.\nRan a quarterly research panel of 40 customers.'}
                  />
                </label>
              </div>
            ))}

            <button className="add-btn" onClick={addExperience}>
              + Add another role
            </button>
          </section>

          <section className="card">
            <div className="card-head">
              <h2>Volunteer experience</h2>
              <p>Optional. Given its own section in every layout.</p>
            </div>

            {(resume.volunteer ?? []).map((job, index) => (
              <div className="entry" key={job.id}>
                <div className="entry-head">
                  <span className="entry-index">Role {index + 1}</span>
                  <button className="text-btn" onClick={() => removeVolunteer(job.id)}>
                    Remove
                  </button>
                </div>
                <div className="field-grid">
                  <Field label="Role" value={job.role} onChange={(v) => patchVolunteer(job.id, { role: v })} placeholder="Mentor" />
                  <Field label="Organisation" value={job.company} onChange={(v) => patchVolunteer(job.id, { company: v })} placeholder="Design Pathways" />
                  <Field label="Location" value={job.location} onChange={(v) => patchVolunteer(job.id, { location: v })} placeholder="Oakland, CA" />
                  <Field label="Start" value={job.start} onChange={(v) => patchVolunteer(job.id, { start: v })} placeholder="2019" />
                  <Field label="End" value={job.end} onChange={(v) => patchVolunteer(job.id, { end: v })} placeholder="Present" />
                </div>
                <label className="field field-wide">
                  <span className="field-label">What you did — one per line</span>
                  <textarea
                    className="input textarea"
                    rows={3}
                    value={job.bullets}
                    onChange={(e) => patchVolunteer(job.id, { bullets: e.target.value })}
                    placeholder={'Mentored six early-career designers through a portfolio programme.\nRan monthly critique sessions.'}
                  />
                </label>
              </div>
            ))}

            <button className="add-btn" onClick={addVolunteer}>
              + Add volunteer role
            </button>
          </section>

          <section className="card">
            <div className="card-head">
              <h2>Education</h2>
              <p>Keep it short once you have work to show.</p>
            </div>

            {resume.education.map((ed, index) => (
              <div className="entry" key={ed.id}>
                <div className="entry-head">
                  <span className="entry-index">Entry {index + 1}</span>
                  {resume.education.length > 1 && (
                    <button className="text-btn" onClick={() => removeEducation(ed.id)}>
                      Remove
                    </button>
                  )}
                </div>
                <div className="field-grid">
                  <Field label="Qualification" value={ed.degree} onChange={(v) => patchEducation(ed.id, { degree: v })} placeholder="BFA, Interaction Design" />
                  <Field label="Institution" value={ed.school} onChange={(v) => patchEducation(ed.id, { school: v })} placeholder="California College of the Arts" />
                  <Field label="Location" value={ed.location} onChange={(v) => patchEducation(ed.id, { location: v })} placeholder="San Francisco, CA" />
                  <Field label="Year" value={ed.year} onChange={(v) => patchEducation(ed.id, { year: v })} placeholder="2016" />
                </div>
                <label className="field field-wide">
                  <span className="field-label">Papers, modules or thesis</span>
                  <textarea
                    className="input textarea"
                    rows={2}
                    value={ed.notes ?? ''}
                    onChange={(e) => patchEducation(ed.id, { notes: e.target.value })}
                    placeholder={'Thesis: Wayfinding systems for public transit\nCoursework: Typography, research methods'}
                  />
                  <span className="field-hint">
                    Optional. One per line — shown under the qualification.
                  </span>
                </label>
              </div>
            ))}

            <button className="add-btn" onClick={addEducation}>
              + Add education
            </button>
          </section>

          <section className="card">
            <div className="card-head">
              <h2>Skills</h2>
              <p>Separate with commas. Eight to twelve is plenty.</p>
            </div>
            <label className="field field-wide">
              <span className="field-label">Skills</span>
              <textarea
                className="input textarea"
                rows={3}
                value={resume.skills}
                onChange={(e) => set('skills', e.target.value)}
                placeholder="Product discovery, Design systems, Figma, Prototyping, HTML & CSS"
              />
            </label>
          </section>

          <section className="card">
            <div className="card-head">
              <h2>Languages and interests</h2>
              <p>Shown in the sidebar of template layouts that have one.</p>
            </div>
            <label className="field field-wide">
              <span className="field-label">Languages — one per line, level after a dash</span>
              <textarea
                className="input textarea"
                rows={3}
                value={resume.languages ?? ''}
                onChange={(e) => set('languages', e.target.value)}
                placeholder={'English — Native\nSpanish — Professional'}
              />
            </label>
            <label className="field field-wide">
              <span className="field-label">Interests — separate with commas</span>
              <textarea
                className="input textarea"
                rows={2}
                value={resume.interests ?? ''}
                onChange={(e) => set('interests', e.target.value)}
                placeholder="Trail running, Ceramics, Typography"
              />
            </label>
          </section>

          <section className="card">
            <div className="card-head">
              <h2>Certificates and awards</h2>
              <p>One per line. Put the issuer or year after a dash — layouts with a rail list them there.</p>
            </div>
            <label className="field field-wide">
              <span className="field-label">Certificates — one per line</span>
              <textarea
                className="input textarea"
                rows={3}
                value={resume.certificates ?? ''}
                onChange={(e) => set('certificates', e.target.value)}
                placeholder={'Design Systems Certificate — Nielsen Norman Group, 2020'}
              />
            </label>
            <label className="field field-wide">
              <span className="field-label">Awards — one per line</span>
              <textarea
                className="input textarea"
                rows={2}
                value={resume.awards ?? ''}
                onChange={(e) => set('awards', e.target.value)}
                placeholder="Internal Design Award — Northwind, 2023"
              />
            </label>
          </section>

          <section className="card">
            <div className="card-head">
              <h2>Additional sections</h2>
              <p>Publications, projects, speaking, references — anything else worth a heading.</p>
            </div>

            {(resume.customSections ?? []).map((section, index) => (
              <div className="entry" key={section.id}>
                <div className="entry-head">
                  <span className="entry-index">Section {index + 1}</span>
                  <button className="text-btn" onClick={() => removeCustomSection(section.id)}>
                    Remove
                  </button>
                </div>
                <Field
                  label="Section title"
                  value={section.title}
                  onChange={(v) => patchCustomSection(section.id, { title: v })}
                  placeholder="Publications"
                />
                <label className="field field-wide">
                  <span className="field-label">Lines — one per line</span>
                  <textarea
                    className="input textarea"
                    rows={3}
                    value={section.body}
                    onChange={(e) => patchCustomSection(section.id, { body: e.target.value })}
                    placeholder={'Designing for the dispatch floor — Papertrail Journal, 2023'}
                  />
                </label>
              </div>
            ))}

            <button className="add-btn" onClick={addCustomSection}>
              + Add section
            </button>
          </section>
        </div>

        <aside className="preview-pane">
          <div className="preview-tools">
            <div className="tool-group">
              <span className="tool-label">Layout</span>
              <div className="seg">
                {templates.map((t) => (
                  <button
                    key={t.id}
                    className={`seg-btn${template === t.id ? ' is-active' : ''}`}
                    onClick={() => setTemplate(t.id)}
                  >
                    {t.name.replace('The ', '')}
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
              <ResumePreview resume={resume} template={template} accent={accent} id="resume-sheet" />
            </Thumb>
          </div>
          <p className="preview-hint">
            {pageCount > 1
              ? `Prints on ${pageCount} A4 pages, each with its own margins.`
              : 'Prints on one A4 page.'}{' '}
            Use your browser's “Save as PDF” destination.
          </p>
        </aside>
      </div>

      <div className="print-host" aria-hidden="true">
        <div className="print-measure" ref={measureRef}>
          <ResumePreview resume={resume} template={template} accent={accent} />
        </div>
        <div className="print-pages" ref={pagesRef} />
      </div>
    </div>
  )
}
