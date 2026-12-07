export type Experience = {
  id: string
  role: string
  company: string
  location: string
  start: string
  end: string
  bullets: string
}

export type Education = {
  id: string
  degree: string
  school: string
  location: string
  year: string
  notes: string
}

export type CustomSection = {
  id: string
  title: string
  body: string
}

export type Resume = {
  name: string
  title: string
  email: string
  phone: string
  location: string
  website: string
  summary: string
  experience: Experience[]
  education: Education[]
  skills: string
  languages: string
  interests: string
  volunteer: Experience[]
  certificates: string
  awards: string
  customSections: CustomSection[]
}

export type TemplateId =
  | 'classic'
  | 'modern'
  | 'compact'
  | 'elegant'
  | 'banner'
  | 'timeline'
  | 'minimal'
  | 'rightbar'
  | 'monogram'
  | 'academic'
  | 'profile'
  | 'slate'
  | 'index'
  | 'column'
  | 'notice'
  | 'ledger'
  | 'gatefold'
  | 'signature'
  | 'stripe'

export type Template = {
  id: TemplateId
  name: string
  tagline: string
  detail: string
  bestFor: string
}

export const templates: Template[] = [
  {
    id: 'classic',
    name: 'The Standard',
    tagline: 'Single column, timeless',
    detail: 'Centered header, ruled sections, generous white space.',
    bestFor: 'Finance, law, operations',
  },
  {
    id: 'modern',
    name: 'The Split',
    tagline: 'Sidebar for the essentials',
    detail: 'A tinted side rail holds contact and skills; the story gets the page.',
    bestFor: 'Product, marketing, design',
  },
  {
    id: 'compact',
    name: 'The Brief',
    tagline: 'Two pages into one',
    detail: 'Tight leading and small headings for long, dense careers.',
    bestFor: 'Engineering, healthcare, academia',
  },
  {
    id: 'elegant',
    name: 'The Serif',
    tagline: 'Quietly distinctive',
    detail: 'Display serif name, hairline rules, letter-spaced section labels.',
    bestFor: 'Editorial, nonprofit, education',
  },
  {
    id: 'banner',
    name: 'The Banner',
    tagline: 'Colour across the top',
    detail: 'A full-width header band holds your name and contact details.',
    bestFor: 'Marketing, sales, hospitality',
  },
  {
    id: 'timeline',
    name: 'The Timeline',
    tagline: 'Dates in their own column',
    detail: 'A narrow date rail runs down the page beside each role and degree.',
    bestFor: 'Long careers, contractors',
  },
  {
    id: 'minimal',
    name: 'The Quiet',
    tagline: 'Almost no rules at all',
    detail: 'Centred name, wide-spaced labels, and white space doing the work.',
    bestFor: 'Design, writing, research',
  },
  {
    id: 'rightbar',
    name: 'The Margin',
    tagline: 'Details parked on the right',
    detail: 'Contact and skills sit in a slim right column; the story stays left.',
    bestFor: 'Consulting, product, technology',
  },
  {
    id: 'monogram',
    name: 'The Monogram',
    tagline: 'Initials as a mark',
    detail: 'A square monogram anchors the header, with tight editorial sections below.',
    bestFor: 'Creative, startups, media',
  },
  {
    id: 'academic',
    name: 'The Dossier',
    tagline: 'Label-and-content grid',
    detail: 'A two-column grid built for long academic and clinical records.',
    bestFor: 'Academia, medicine, research',
  },
  {
    id: 'profile',
    name: 'The Profile',
    tagline: 'Dark band, right-hand rail',
    detail: 'A charcoal header frames your name; languages, skills and interests fill a tinted rail.',
    bestFor: 'Engineering, technical support, operations',
  },
  {
    id: 'slate',
    name: 'The Slate',
    tagline: 'Monogram over a slate band',
    detail: 'Initials boxed above an italic name, with a left rail of contact details and skill bars.',
    bestFor: 'Design, marketing, creative technology',
  },
  {
    id: 'index',
    name: 'The Index',
    tagline: 'Spaced name, tabbed sections',
    detail: 'A wide-tracked uppercase name over a dark role bar, with black section tabs and a right rail.',
    bestFor: 'Engineering, operations, administration',
  },
  {
    id: 'column',
    name: 'The Column',
    tagline: 'Tabbed, one column',
    detail: 'The Index without the rail: every tabbed section runs the full width of the page.',
    bestFor: 'Long careers, technical CVs',
  },
  {
    id: 'notice',
    name: 'The Notice',
    tagline: 'Contact beside the summary',
    detail: 'Name and role above a contact block that runs alongside your opening paragraph.',
    bestFor: 'Coordinator and customer-facing roles',
  },
  {
    id: 'ledger',
    name: 'The Ledger',
    tagline: 'Framed name, left rail',
    detail: 'A framed name on a dark band, with credentials stacked down a tinted left column.',
    bestFor: 'Consulting, finance, healthcare',
  },
  {
    id: 'gatefold',
    name: 'The Gatefold',
    tagline: 'Big initials, side panel',
    detail: 'An oversized monogram and contact column hold the left edge; the story runs to the right.',
    bestFor: 'Creative direction, media, startups',
  },
  {
    id: 'signature',
    name: 'The Signature',
    tagline: 'Stacked name, wide rules',
    detail: 'A two-line name with contact set opposite, then ruled sections across the full width.',
    bestFor: 'Writing, research, nonprofit',
  },
  {
    id: 'stripe',
    name: 'The Stripe',
    tagline: 'Colour name, dark strip',
    detail: 'Your name in the accent ink above a dark contact band, with sections ruled in colour.',
    bestFor: 'Sales, support, technical roles',
  },
]

export type LetterTemplate = { id: TemplateId; name: string; tagline: string }

/**
 * One letterhead per resume layout. A letter should look like it was written by
 * the same person who wrote the resume, so every CV template has a partner
 * design that repeats its name treatment, rules and accent ink.
 */
export const letterTemplates: LetterTemplate[] = templates.map(({ id, name, tagline }) => ({
  id,
  name,
  tagline,
}))

export const accents = [
  { name: 'Ink', value: '#1d2333' },
  { name: 'Forest', value: '#2f6b4f' },
  { name: 'Clay', value: '#b2543a' },
  { name: 'Marigold', value: '#c78414' },
  { name: 'Harbor', value: '#2c5f8a' },
  { name: 'Plum', value: '#6b3f6e' },
]

export const emptyResume: Resume = {
  name: '',
  title: '',
  email: '',
  phone: '',
  location: '',
  website: '',
  summary: '',
  experience: [
    { id: 'e1', role: '', company: '', location: '', start: '', end: '', bullets: '' },
  ],
  education: [{ id: 'ed1', degree: '', school: '', location: '', year: '', notes: '' }],
  skills: '',
  languages: '',
  interests: '',
  volunteer: [],
  certificates: '',
  awards: '',
  customSections: [],
}

export const sampleResume: Resume = {
  name: 'Amara Osei',
  title: 'Senior Product Designer',
  email: 'amara.osei@example.com',
  phone: '(415) 555-0134',
  location: 'Oakland, CA',
  website: 'amaraosei.design',
  summary:
    'Product designer with eight years spent turning tangled internal tools into software people finish their work in. I lead discovery with research, prototype quickly, and stay close to engineering through the build.',
  experience: [
    {
      id: 'e1',
      role: 'Senior Product Designer',
      company: 'Northwind Logistics',
      location: 'Oakland, CA',
      start: '2021',
      end: 'Present',
      bullets:
        'Rebuilt the dispatch console used by 900+ coordinators, cutting average route setup from 11 minutes to 4.\nRan a quarterly research panel of 40 customers and turned findings into a prioritised backlog adopted by three squads.\nIntroduced a shared Figma component library that reduced design handoff questions by roughly a third.',
    },
    {
      id: 'e2',
      role: 'Product Designer',
      company: 'Cedar & Finch',
      location: 'San Francisco, CA',
      start: '2017',
      end: '2021',
      bullets:
        'Designed the onboarding flow for a B2B billing product, lifting trial activation from 38% to 61%.\nPartnered with two engineers to ship a self-serve report builder from first sketch to launch in nine weeks.',
    },
  ],
  education: [
    {
      id: 'ed1',
      degree: 'BFA, Interaction Design',
      school: 'California College of the Arts',
      location: 'San Francisco, CA',
      year: '2016',
      notes:
        'Thesis: Wayfinding systems for public transit\nCoursework: Typography, research methods, interaction design',
    },
  ],
  skills:
    'Product discovery · Design systems · Figma · Prototyping · Usability testing · HTML & CSS · Workshop facilitation',
  languages: 'English — Native\nSpanish — Professional\nFrench — Conversational',
  interests: 'Trail running · Ceramics · Typography · Documentary photography',
  volunteer: [
    {
      id: 'v1',
      role: 'Mentor, Design Pathways',
      company: 'Bay Area Design Collective',
      location: 'Oakland, CA',
      start: '2019',
      end: 'Present',
      bullets:
        'Mentored six early-career designers through a nine-month portfolio programme.\nRan monthly critique sessions for a cohort of twenty.',
    },
  ],
  certificates:
    'Design Systems Certificate — Nielsen Norman Group, 2020\nAccessibility for Product Teams — Deque University, 2022',
  awards: 'Internal Design Award — Northwind Logistics, 2023',
  customSections: [
    {
      id: 'cs1',
      title: 'Selected writing',
      body: 'Designing for the dispatch floor — Papertrail Journal, 2023\nWhat research actually changes — internal talk, 2022',
    },
  ],
}
