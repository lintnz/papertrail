/**
 * Print pagination for the resume sheet.
 *
 * A single element cannot carry margins on every printed page: the browser only
 * applies its padding to the first fragment, so a second page comes out jammed
 * against the paper edge. Here the sheet is laid out at print width, safe break
 * points are measured (line boxes and block edges, never through a line of
 * text), and the result is sliced into real A4 page boxes that each have their
 * own margins.
 */

const MM = 96 / 25.4
const PAGE_W_MM = 210
const PAGE_H_MM = 296.5
const PAD_X_MM = 15
const PAD_Y_MM = 14
const CONTENT_W_MM = PAGE_W_MM - PAD_X_MM * 2
const CONTENT_H_PX = (PAGE_H_MM - PAD_Y_MM * 2) * MM

/** Layouts that pad themselves and paint edge to edge on their own page. */
const BLEED_TEMPLATES = new Set([
  'modern',
  'profile',
  'banner',
  'slate',
  'index',
  'column',
  'ledger',
  'gatefold',
])

const round2 = (value: number) => Math.round(value * 100) / 100

const sheetIn = (host: HTMLElement) => host.querySelector<HTMLElement>('.sheet')

/** Set the measuring host to a page's content width and return its sheet. */
function layOutAt(host: HTMLElement, widthMm: number) {
  const sheet = sheetIn(host)
  if (!sheet) return null
  host.style.width = `${widthMm * MM}px`
  return sheet
}

type LineBox = { top: number; bottom: number }

type BreakPoints = {
  points: number[]
  lines: LineBox[]
  headings: LineBox[]
  groups: LineBox[]
}

function firstLineBottom(host: HTMLElement, base: number): number | null {
  const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.nodeValue?.trim()) continue
    const range = document.createRange()
    range.selectNodeContents(node)
    const line = Array.from(range.getClientRects()).find((rect) => rect.height >= 1)
    if (line) return round2(line.bottom - base)
  }
  return null
}

function collectBreakPoints(sheet: HTMLElement): BreakPoints {
  const base = sheet.getBoundingClientRect().top
  const points = new Set<number>([0])
  const lines: LineBox[] = []
  const headings: LineBox[] = []

  sheet.querySelectorAll<HTMLElement>('*').forEach((el) => {
    const rect = el.getBoundingClientRect()
    if (rect.height < 1) return
    const box = { top: round2(rect.top - base), bottom: round2(rect.bottom - base) }
    points.add(box.top)
    points.add(box.bottom)
    if (el.matches('h3, h4')) headings.push(box)
  })

  // Line boxes, so a break never cuts through a line of text. A range over one
  // text node returns one rect per line it occupies.
  const walker = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.nodeValue?.trim()) continue
    const range = document.createRange()
    range.selectNodeContents(node)
    for (const rect of Array.from(range.getClientRects())) {
      if (rect.height < 1) continue
      const line = { top: round2(rect.top - base), bottom: round2(rect.bottom - base) }
      lines.push(line)
      points.add(line.top)
      points.add(line.bottom)
    }
  }

  // A heading must not be left alone at the bottom of a page: extend its guard
  // over the line that follows it (a company, an issuer, the first bullet).
  const zones = headings.map((heading) => {
    let next: LineBox | null = null
    for (const line of lines) {
      if (line.top < heading.bottom - 0.5) continue
      if (!next || line.top < next.top) next = line
    }
    const keepWith = next && next.top - heading.bottom <= 48 ? next : null
    return { top: heading.top, bottom: keepWith ? keepWith.bottom : heading.bottom }
  })

  // A role or degree keeps its title and company with at least its first
  // bullet: a break inside that block moves to the top of the entry.
  const groups: LineBox[] = []
  sheet.querySelectorAll<HTMLElement>('.rs-job, .pf-job, .tl-job, .rs-cert').forEach((entry) => {
    const rect = entry.getBoundingClientRect()
    if (rect.height < 1) return
    const firstList = entry.querySelector<HTMLElement>('.rs-list')
    groups.push({
      top: round2(rect.top - base),
      bottom:
        (firstList && firstLineBottom(firstList, base)) ??
        round2((firstList ?? entry).getBoundingClientRect().top - base),
    })
  })

  return { points: [...points].sort((a, b) => a - b), lines, headings: zones, groups }
}

function pickBreak(
  points: number[],
  lines: LineBox[],
  headings: LineBox[],
  groups: LineBox[],
  from: number,
  limit: number,
) {
  const minFill = CONTENT_H_PX * 0.25
  let pick = -1
  for (const point of points) {
    if (point > limit + 0.01) break
    if (point >= from + minFill) pick = point
  }
  if (pick <= from + 0.5) return limit

  for (let guard = 0; guard < 12; guard++) {
    // Inside a role's title/company block: start the page at the entry instead
    // of leaving the title stranded above its bullets.
    const entry = groups.find((group) => pick > group.top + 0.5 && pick <= group.bottom + 0.5)
    // A line box straddling the break (common in two-column layouts) moves the
    // break up to that line's top, so no page starts mid-line.
    const straddling = lines.find((line) => line.top < pick - 0.5 && line.bottom > pick + 0.5)
    // A section heading left alone at the very bottom moves down too.
    const orphaned = headings.find((heading) => Math.abs(heading.bottom - pick) <= 8)
    const next = entry ? entry.top : straddling ? straddling.top : orphaned ? orphaned.top : null
    if (next === null || next <= from + 0.5) break
    pick = next
  }

  return pick
}

/** Offsets from the top of the sheet where each printed page begins. */
function pageStarts(sheet: HTMLElement): number[] {
  const total = sheet.getBoundingClientRect().height
  const { points, lines, headings, groups } = collectBreakPoints(sheet)
  const starts = [0]
  let from = 0
  let guard = 0

  while (total - from > CONTENT_H_PX + 0.5 && guard++ < 60) {
    // A single block taller than the page: fill the page and let it continue.
    const pick = Math.min(
      pickBreak(points, lines, headings, groups, from, from + CONTENT_H_PX),
      total,
    )
    starts.push(pick)
    from = pick
  }

  return starts
}

/**
 * Number of A4 pages the resume prints on. One page keeps the existing
 * single-sheet print path, which some layouts use for full-bleed colour.
 */
export function resumePageCount(host: HTMLElement, template: string): number {
  const bleed = BLEED_TEMPLATES.has(template)
  const sheet = layOutAt(host, bleed ? PAGE_W_MM : CONTENT_W_MM)
  if (!sheet) return 1

  const limit = (bleed ? PAGE_H_MM : PAGE_H_MM - PAD_Y_MM * 2) * MM
  if (sheet.getBoundingClientRect().height <= limit + 0.5) return 1

  const paginated = layOutAt(host, CONTENT_W_MM)
  if (!paginated) return 1
  return pageStarts(paginated).length
}

function clearPages(pages: HTMLElement) {
  pages.replaceChildren()
  delete pages.dataset.count
}

/**
 * Build one clipped A4 page per slice. Returns the page count; a resume that
 * fits on one page leaves the normal print path in charge.
 */
export function buildPrintPages(
  host: HTMLElement,
  pages: HTMLElement,
  template: string,
): number {
  clearPrintPages(pages)
  const bleed = BLEED_TEMPLATES.has(template)

  const single = layOutAt(host, bleed ? PAGE_W_MM : CONTENT_W_MM)
  if (!single) return 1
  const limit = (bleed ? PAGE_H_MM : PAGE_H_MM - PAD_Y_MM * 2) * MM
  if (single.getBoundingClientRect().height <= limit + 0.5) return 1

  const sheet = layOutAt(host, CONTENT_W_MM)
  if (!sheet) return 1
  const starts = pageStarts(sheet)
  if (starts.length < 2) return 1

  for (const start of starts) {
    const page = document.createElement('div')
    page.className = 'print-page'

    const clip = document.createElement('div')
    clip.className = 'print-page-clip'

    const shift = document.createElement('div')
    shift.className = 'print-page-shift'
    shift.style.top = `${-(start * 25.4) / 96}mm`

    const clone = sheet.cloneNode(true) as HTMLElement
    clone.removeAttribute('id')

    shift.appendChild(clone)
    clip.appendChild(shift)
    page.appendChild(clip)
    pages.appendChild(page)
  }

  pages.dataset.count = String(starts.length)
  document.documentElement.classList.add('is-paginated')
  return starts.length
}

export function clearPrintPages(pages?: HTMLElement | null) {
  document.documentElement.classList.remove('is-paginated')
  if (pages) clearPages(pages)
}
