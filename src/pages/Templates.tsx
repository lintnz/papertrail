import { useState } from 'react'
import { Link } from 'react-router-dom'
import ResumePreview from '../components/ResumePreview'
import Thumb from '../components/Thumb'
import { accents, sampleResume, templates } from '../resume'

export default function Templates() {
  const [accent, setAccent] = useState(accents[0].value)

  return (
    <>
      <section className="page-head">
        <div className="shell">
          <p className="eyebrow">Template gallery</p>
          <h1>Pick a page, then make it yours</h1>
          <p className="lede">
            The same content, shown nineteen ways. Choose an accent ink to see how each
            layout carries it, then open one in the builder — your text always survives
            a swap.
          </p>

          <div className="ink-row">
            <span className="ink-label">Accent</span>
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
            <span className="ink-name">
              {accents.find((ink) => ink.value === accent)?.name}
            </span>
          </div>
        </div>
      </section>

      <section className="section section-tight">
        <div className="shell gallery">
          {templates.map((template) => (
            <article className="gallery-item" key={template.id}>
              <div className="gallery-frame">
                <Thumb maxScale={0.62}>
                  <ResumePreview
                    resume={sampleResume}
                    template={template.id}
                    accent={accent}
                  />
                </Thumb>
              </div>
              <div className="gallery-meta">
                <div>
                  <h2>{template.name}</h2>
                  <p className="gallery-tag">{template.tagline}</p>
                </div>
                <Link
                  to={`/builder?template=${template.id}&accent=${encodeURIComponent(accent)}`}
                  className="btn btn-outline btn-sm"
                >
                  Use template
                </Link>
              </div>
              <p className="gallery-detail">{template.detail}</p>
              <p className="gallery-best">Best for {template.bestFor.toLowerCase()}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="cta-band">
        <div className="shell cta-inner">
          <h2>Still deciding? Open one and type.</h2>
          <p>Templates are a click apart, and switching never costs you a sentence.</p>
          <Link to="/builder" className="btn btn-light btn-lg">
            Open the builder
          </Link>
        </div>
      </section>
    </>
  )
}
