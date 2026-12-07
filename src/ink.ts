/**
 * Colour helpers for accent inks.
 *
 * The palette is chosen for rules and bands, not for small type: Marigold fails
 * AA both as text on paper and as the background of white text, and semi-opaque
 * white fails on Clay. These functions pick a readable partner for each use.
 */

const DARK = '#14161b'

type Rgb = { r: number; g: number; b: number }

const rgb = (hex: string): Rgb => {
  const value = hex.replace('#', '').trim()
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value
  return {
    r: parseInt(full.slice(0, 2), 16) || 0,
    g: parseInt(full.slice(2, 4), 16) || 0,
    b: parseInt(full.slice(4, 6), 16) || 0,
  }
}

const channel = (value: number) => {
  const c = value / 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

const luminance = (hex: string) => {
  const { r, g, b } = rgb(hex)
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

const ratio = (a: string, b: string) => {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

const shade = (hex: string, toward: string, amount: number) => {
  const from = rgb(hex)
  const to = rgb(toward)
  const part = (a: number, b: number) => Math.round(a + (b - a) * amount)
  return `#${[part(from.r, to.r), part(from.g, to.g), part(from.b, to.b)]
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')}`
}

/** The accent, darkened as far as needed for AA text on white paper. */
export function accentText(accent: string) {
  let ink = accent
  for (let step = 0; step < 12 && ratio(ink, '#ffffff') < 4.5; step++) {
    ink = shade(ink, DARK, 0.06)
  }
  return ink
}

/** Text and initials set on a filled accent panel. */
export function inkOn(accent: string) {
  return ratio(accent, '#ffffff') >= ratio(accent, DARK) ? '#ffffff' : DARK
}
