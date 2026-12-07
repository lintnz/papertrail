import type { TemplateId } from './resume'

export const steps = [
  {
    number: '01',
    title: 'Choose a template',
    body: 'Four layouts, each built to survive an applicant tracking system and a human skim. Swap templates later without retyping anything.',
  },
  {
    number: '02',
    title: 'Write with the preview open',
    body: 'Your page updates as you type. Sections reflow, nothing overflows, and the printed result is exactly what you see.',
  },
  {
    number: '03',
    title: 'Export and apply',
    body: 'Download a clean PDF or print straight from the browser. Your work saves locally, so you can come back and tailor it per role.',
  },
]

export const features = [
  {
    title: 'Live page preview',
    body: 'An A4 sheet renders beside the form. See exactly where a sentence lands before you commit to it.',
  },
  {
    title: 'Nineteen real layouts',
    body: 'Single column, sidebar, compact, and serif — each with its own type scale rather than one design recoloured.',
  },
  {
    title: 'Six accent inks',
    body: 'One controlled colour per document. Enough to feel considered, restrained enough for a conservative industry.',
  },
  {
    title: 'Print-perfect export',
    body: 'Dedicated print styles strip the app away and hand the page to your browser at true paper size.',
  },
  {
    title: 'Saves as you go',
    body: 'Every keystroke is stored in your browser. Close the tab, come back, keep writing.',
  },
  {
    title: 'Matching cover letter',
    body: 'Carry your name, contact details, and accent colour into a letter that reads like the same person wrote both.',
  },
]

export const plans = [
  {
    name: 'Draft',
    price: 'Free',
    note: 'For one good application',
    features: [
      'All nineteen templates',
      'Live preview and print export',
      'Local autosave',
      'Cover letter builder',
    ],
    cta: 'Start drafting',
    featured: false,
  },
  {
    name: 'Tailor',
    price: '$6',
    period: '/month',
    note: 'For an active search',
    features: [
      'Everything in Draft',
      'Unlimited saved versions',
      'Per-role variants with change history',
      'ATS keyword comparison',
      'Priority template updates',
    ],
    cta: 'Choose Tailor',
    featured: true,
  },
  {
    name: 'Studio',
    price: '$14',
    period: '/month',
    note: 'For coaches and small teams',
    features: [
      'Everything in Tailor',
      'Shared client workspace',
      'Comment threads on drafts',
      'Custom accent and font pairing',
    ],
    cta: 'Choose Studio',
    featured: false,
  },
]

export const faqs = [
  {
    q: 'Do I need an account to build a resume?',
    a: 'No. The builder works entirely in your browser and saves to local storage. An account is optional: it holds the resumes and letters you explicitly press “Save to account” on, so they follow you to another device.',
  },
  {
    q: 'Will my resume get through an applicant tracking system?',
    a: 'Every template uses real selectable text, standard section headings, and a single-column reading order in the exported PDF. Avoid tables and graphics in the body, and keep file names simple.',
  },
  {
    q: 'Can I change templates without losing my content?',
    a: 'Yes. Templates are presentation only — your text lives in the form. Switch layout or accent colour at any point and the same content reflows into the new design.',
  },
  {
    q: 'How do I get a PDF?',
    a: 'Use Download PDF in the builder. Your browser print dialog opens with the page already isolated at A4 size; choose Save as PDF as the destination.',
  },
  {
    q: 'How long should a resume be?',
    a: 'One page if you have under about eight years of relevant experience, two if you genuinely need them. The Brief template fits the most content per page without shrinking type below 10pt.',
  },
  {
    q: 'Is my data uploaded anywhere?',
    a: 'Only if you create an account and save a document to it. Otherwise everything stays in this browser on this device, and printing happens locally. Saved documents are tied to your account by row-level security in the database, so no other account can read them.',
  },
]

export const quotes = [
  {
    body: 'I stopped rewriting the same resume from scratch for every posting. Changing two lines and re-exporting takes five minutes now.',
    name: 'Devin R.',
    role: 'Operations manager',
  },
  {
    body: 'The sidebar template gave my career change somewhere to put the certificates without burying the actual work history.',
    name: 'Priya N.',
    role: 'Career switcher, healthcare',
  },
  {
    body: 'I hand the link to clients who overthink formatting. They fill in the fields, print, and we spend our session on content instead.',
    name: 'Marta L.',
    role: 'Career coach',
  },
]

type CatalogItem = { name: string; role: string; template: TemplateId; accent: string }

export const catalog: CatalogItem[] = [
  { name: 'Clinical Nurse', role: 'Healthcare', template: 'rightbar', accent: '#2c5f8a' },
  { name: 'Product Designer', role: 'Design', template: 'monogram', accent: '#2f6b4f' },
  { name: 'Account Executive', role: 'Sales', template: 'banner', accent: '#1d2333' },
  { name: 'Software Engineer', role: 'Engineering', template: 'compact', accent: '#2c5f8a' },
  { name: 'Teacher', role: 'Education', template: 'elegant', accent: '#b2543a' },
  { name: 'Financial Analyst', role: 'Finance', template: 'timeline', accent: '#1d2333' },
  { name: 'Operations Manager', role: 'Operations', template: 'classic', accent: '#6b3f6e' },
  { name: 'Recent Graduate', role: 'Entry level', template: 'minimal', accent: '#c78414' },
  { name: 'Research Fellow', role: 'Academia', template: 'academic', accent: '#2c5f8a' },
  { name: 'Marketing Lead', role: 'Marketing', template: 'banner', accent: '#b2543a' },
]

export const heroPicks: { label: string; template: TemplateId; accent: string }[] = [
  { label: 'Design', template: 'monogram', accent: '#2f6b4f' },
  { label: 'Engineering', template: 'compact', accent: '#2c5f8a' },
  { label: 'Finance', template: 'timeline', accent: '#1d2333' },
  { label: 'Education', template: 'elegant', accent: '#b2543a' },
]

export const roleSearches = [
  'Registered nurse',
  'Customer service',
  'Software engineer',
  'Project manager',
  'Administrative assistant',
  'Marketing manager',
  'Teacher',
  'Data analyst',
  'Sales representative',
  'Warehouse associate',
]

export const stats = [
  { value: '4', label: 'Purpose-built layouts' },
  { value: '6', label: 'Accent inks per document' },
  { value: 'A4', label: 'Print-true PDF export' },
  { value: '0', label: 'Accounts needed to start' },
]

export const checklist = [
  'Selectable text, no images of words',
  'Standard headings recruiters scan for',
  'Contact details in the first screenful',
  'One page of paper, not two half-pages',
  'Dates written the same way everywhere',
]
