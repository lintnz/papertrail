import type { Paragraph as DocxParagraph } from 'docx'
import type { Letter } from './components/LetterPreview'
import type { Resume } from './resume'

/**
 * Word exports.
 *
 * These are plain, editable documents rather than copies of the preview: real
 * paragraphs, real bullets, A4 with the same margins, headings in the chosen
 * ink. `docx` is imported on demand so it never lands in the main chunk.
 */

const PAGE_WIDTH = 11906 // A4 in twips
const PAGE_HEIGHT = 16838
const MARGIN_Y = 794 // 14mm
const MARGIN_X = 850 // 15mm
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2

const INK = '1B1D21'
const BODY = '2B2E34'
const MUTED = '5C6068'
const FAINT = '6C7079'
const RULE = 'E3E0DA'

const hex = (value: string) => value.replace('#', '').toUpperCase()

const splitLines = (text: string) =>
  (text ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

const splitList = (text: string) =>
  (text ?? '')
    .split(/[,·\n]/)
    .map((item) => item.trim())
    .filter(Boolean)

const dates = (start: string, end: string) => [start, end].filter(Boolean).join(' – ')

const fileName = (name: string, suffix: string) => {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `${slug || 'papertrail'}-${suffix}.docx`
}

const pageSetup = () => ({
  size: { width: PAGE_WIDTH, height: PAGE_HEIGHT },
  margin: { top: MARGIN_Y, bottom: MARGIN_Y, left: MARGIN_X, right: MARGIN_X },
})

const saveBlob = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export async function downloadResumeDocx(resume: Resume, accent: string) {
  const { BorderStyle, Document, Packer, Paragraph, TabStopType, TextRun } = await import('docx')
  const accentHex = hex(accent || '#234b3b')

  const children: DocxParagraph[] = []

  const heading = (label: string) =>
    new Paragraph({
      spacing: { before: 260, after: 110 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: RULE, space: 4 } },
      children: [
        new TextRun({
          text: label.toUpperCase(),
          bold: true,
          size: 22,
          color: accentHex,
          characterSpacing: 24,
        }),
      ],
    })

  const entry = (title: string, meta: string, right: string): DocxParagraph[] => {
    const rows: DocxParagraph[] = [
      new Paragraph({
        tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_WIDTH }],
        spacing: { before: 140, after: 20 },
        children: [
          new TextRun({ text: title, bold: true, size: 22, color: INK }),
          ...(right ? [new TextRun({ text: `\t${right}`, size: 20, color: FAINT })] : []),
        ],
      }),
    ]
    if (meta) {
      rows.push(
        new Paragraph({
          spacing: { after: 60 },
          children: [new TextRun({ text: meta, size: 20, color: MUTED, italics: true })],
        }),
      )
    }
    return rows
  }

  const bullets = (text: string) =>
    splitLines(text).map(
      (line) =>
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 30 },
          children: [new TextRun({ text: line, size: 20, color: BODY })],
        }),
    )

  children.push(
    new Paragraph({
      spacing: { after: 40 },
      children: [
        new TextRun({ text: resume.name || 'Your Name', bold: true, size: 48, color: INK }),
      ],
    }),
  )

  if (resume.title) {
    children.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [new TextRun({ text: resume.title, size: 22, color: accentHex })],
      }),
    )
  }

  const contact = [resume.email, resume.phone, resume.location, resume.website].filter(Boolean).join('  ·  ')
  if (contact) {
    children.push(
      new Paragraph({
        spacing: { after: 120 },
        border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: RULE, space: 8 } },
        children: [new TextRun({ text: contact, size: 20, color: MUTED })],
      }),
    )
  }

  if (resume.summary.trim()) {
    children.push(heading('Summary'))
    children.push(
      new Paragraph({
        spacing: { after: 40 },
        children: [new TextRun({ text: resume.summary.trim(), size: 22, color: BODY })],
      }),
    )
  }

  const experience = resume.experience.filter(
    (job) => job.role || job.company || splitLines(job.bullets).length > 0,
  )
  if (experience.length) {
    children.push(heading('Experience'))
    for (const job of experience) {
      const meta = [job.company, job.location].filter(Boolean).join(' — ')
      children.push(...entry(job.role || 'Role title', meta, dates(job.start, job.end)))
      children.push(...bullets(job.bullets))
    }
  }

  const volunteer = (resume.volunteer ?? []).filter(
    (job) => job.role || job.company || splitLines(job.bullets).length > 0,
  )
  if (volunteer.length) {
    children.push(heading('Volunteer experience'))
    for (const job of volunteer) {
      const meta = [job.company, job.location].filter(Boolean).join(' — ')
      children.push(...entry(job.role || 'Role title', meta, dates(job.start, job.end)))
      children.push(...bullets(job.bullets))
    }
  }

  const education = resume.education.filter((item) => item.degree || item.school)
  if (education.length) {
    children.push(heading('Education'))
    for (const item of education) {
      const meta = [item.school, item.location].filter(Boolean).join(' — ')
      children.push(...entry(item.degree || 'Qualification', meta, item.year))
      children.push(...bullets(item.notes))
    }
  }

  const customSections = (resume.customSections ?? []).filter(
    (section) => section.title.trim() || splitLines(section.body).length > 0,
  )
  for (const section of customSections) {
    children.push(heading(section.title.trim() || 'Additional information'))
    children.push(...bullets(section.body))
  }

  const skills = splitList(resume.skills)
  if (skills.length) {
    children.push(heading('Skills'))
    children.push(
      new Paragraph({
        spacing: { after: 40 },
        children: [new TextRun({ text: skills.join(' · '), size: 22, color: BODY })],
      }),
    )
  }

  const languages = splitLines(resume.languages)
  if (languages.length) {
    children.push(heading('Languages'))
    for (const line of languages) {
      children.push(
        new Paragraph({
          spacing: { after: 30 },
          children: [new TextRun({ text: line, size: 22, color: BODY })],
        }),
      )
    }
  }

  const certificates = splitLines(resume.certificates)
  if (certificates.length) {
    children.push(heading('Certificates'))
    children.push(...bullets(certificates.join('\n')))
  }

  const awards = splitLines(resume.awards)
  if (awards.length) {
    children.push(heading('Awards'))
    children.push(...bullets(awards.join('\n')))
  }

  const interests = splitList(resume.interests)
  if (interests.length) {
    children.push(heading('Interests'))
    children.push(
      new Paragraph({
        spacing: { after: 40 },
        children: [new TextRun({ text: interests.join(' · '), size: 22, color: BODY })],
      }),
    )
  }

  const doc = new Document({
    creator: 'Papertrail',
    title: `${resume.name || 'Resume'} — Resume`,
    description: 'Resume exported from Papertrail',
    styles: {
      default: {
        document: {
          run: { font: 'Calibri', size: 21, color: BODY },
          paragraph: { spacing: { line: 276 } },
        },
      },
    },
    sections: [{ properties: { page: pageSetup() }, children }],
  })

  saveBlob(await Packer.toBlob(doc), fileName(resume.name, 'resume'))
}

export async function downloadLetterDocx(letter: Letter, accent: string) {
  const { BorderStyle, Document, Packer, Paragraph, TextRun } = await import('docx')
  const accentHex = hex(accent || '#234b3b')

  const today = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  const paragraphs = letter.body
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)

  const children: DocxParagraph[] = [
    new Paragraph({
      spacing: { after: 40 },
      children: [
        new TextRun({ text: letter.name || 'Your Name', bold: true, size: 48, color: INK }),
      ],
    }),
  ]

  const contact = [letter.email, letter.phone].filter(Boolean).join('  ·  ')
  if (contact) {
    children.push(
      new Paragraph({
        spacing: { after: 160 },
        border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: RULE, space: 8 } },
        children: [new TextRun({ text: contact, size: 20, color: MUTED })],
      }),
    )
  }

  children.push(
    new Paragraph({
      spacing: { after: 200 },
      children: [new TextRun({ text: today, size: 21, color: MUTED })],
    }),
    new Paragraph({
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: letter.manager ? `Dear ${letter.manager},` : 'Dear Hiring Manager,',
          size: 22,
          color: BODY,
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: `Re: ${letter.role || 'the role'} — ${letter.company || 'your team'}`,
          bold: true,
          size: 22,
          color: accentHex,
        }),
      ],
    }),
  )

  for (const paragraph of paragraphs) {
    children.push(
      new Paragraph({
        spacing: { after: 180 },
        children: [new TextRun({ text: paragraph, size: 22, color: BODY })],
      }),
    )
  }

  children.push(
    new Paragraph({
      spacing: { before: 160, after: 40 },
      children: [new TextRun({ text: letter.closing || 'Sincerely,', size: 22, color: BODY })],
    }),
    new Paragraph({
      children: [new TextRun({ text: letter.name || 'Your Name', bold: true, size: 22, color: INK })],
    }),
  )

  const doc = new Document({
    creator: 'Papertrail',
    title: `${letter.name || 'Cover letter'} — Cover letter`,
    description: 'Cover letter exported from Papertrail',
    styles: {
      default: {
        document: {
          run: { font: 'Calibri', size: 22, color: BODY },
          paragraph: { spacing: { line: 276 } },
        },
      },
    },
    sections: [{ properties: { page: pageSetup() }, children }],
  })

  saveBlob(await Packer.toBlob(doc), fileName(letter.name, 'cover-letter'))
}
