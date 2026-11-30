export type NavItem = { label: string; href: string };

const nav: readonly NavItem[] = [
  { label: 'Work', href: '/#work' },
  { label: 'Impact', href: '/#impact' },
  { label: 'About', href: '/#about' },
  { label: 'Skills', href: '/#skills' },
  { label: 'Contact', href: '/#contact' },
];

export const site = {
  name: 'Brian Byrne',
  url: 'https://bbyrne.com',
  mark: 'BB',
  analytics: {
    measurementId: 'G-VWMVRFQVS1',
    hosts: ['bbyrne.com', 'www.bbyrne.com', 'babyrne.github.io'],
  },
  metadata: {
    title: 'Brian Byrne — Senior front-end & full-stack engineer',
    description:
      'Senior front-end & full-stack engineer — React, TypeScript, design systems. Product UI at AWS and Clearbrief. Open to leadership, senior & staff roles.',
  },
  // Person structured data (JSON-LD). jobTitle is hero.title.
  person: {
    knowsAbout: [
      'React',
      'TypeScript',
      'Next.js',
      'Design systems',
      'Node.js',
      'AWS',
    ],
  },
  // Link-preview cards, rendered to PNG by scripts/og.ts. The rest of their
  // text is hero.title, hero.status, name and mark.
  og: {
    tagline: 'React, TypeScript, design systems.',
    domain: 'bbyrne.com',
    homeAlt:
      'Brian Byrne, senior front-end and full-stack engineer: React, TypeScript, design systems. Open to leadership, senior and staff roles.',
    caseStudyAlt: (title: string) => `${title}: a case study by Brian Byrne`,
  },
  skipLink: 'Skip to content',
  nav,
  navLabel: 'Primary',
  menuLabel: 'Menu',
  resume: {
    href: '/brian-byrne-resume.pdf',
    label: 'Résumé',
    footerLabel: 'Résumé (PDF)',
  },
  email: {
    address: 'me@bbyrne.com',
    href: 'mailto:me@bbyrne.com',
    shortLabel: 'Email',
    copyLabel: 'Copy email address',
    copied: 'Copied',
    copiedAnnouncement: 'Email address copied',
    failedAnnouncement: "Couldn't copy. The address is me@bbyrne.com.",
  },
  links: {
    linkedin: {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/brianadambyrne',
    },
    github: {
      label: 'GitHub · BAByrne',
      shortLabel: 'GitHub',
      href: 'https://github.com/BAByrne',
    },
    repo: 'https://github.com/BAByrne/bbyrne.com',
  },
  footer: {
    heading: "Let's build something.",
    lede: "Hiring for a leadership, senior or staff front-end / full-stack role? I'd like to hear about it.",
    copyright: '© Brian Byrne',
    credit: 'Built with Next.js, TypeScript and Claude Code',
  },
  theme: {
    toDark: 'Switch to dark theme',
    toLight: 'Switch to light theme',
  },
  hero: {
    status: 'Open to leadership, senior & staff roles',
    detail: 'Remote since 2019',
    title: 'Senior front-end & full-stack engineer',
    titleMuted: '— React, TypeScript, design systems.',
    lede: 'I build product UI that holds up at scale — from design-system components at AWS to full-stack features used by thousands of firms.',
    resumeLabel: 'Download résumé (PDF)',
    strip: [
      {
        label: 'Most recently',
        name: 'Clearbrief',
        detail: 'Legal tech, full stack',
      },
      { label: 'Before', name: 'AWS', detail: 'CloudWatch Logs' },
      {
        label: 'Earlier',
        name: 'Vieux & Associates',
        detail: 'Cloud flood-management platform',
      },
    ],
  },
  work: {
    heading: 'Selected work',
    kicker: 'problem → build → outcome',
    rows: { problem: 'Problem', built: 'Built', outcome: 'Outcome' },
    caseStudyLabel: 'Read the case study',
    caseStudyShortLabel: 'Case study',
  },
  impact: { heading: 'Impact, by the numbers' },
  about: {
    heading: 'About',
    paragraphs: [
      "I'm a senior front-end and full-stack engineer, working remotely since 2019. At Clearbrief I owned features end to end — UX, API and UI — for legal-tech software used by thousands of firms. Before that I built design-system components at AWS and a cloud flood-management platform at Vieux & Associates, including its component library from scratch.",
      "I came to engineering from web and motion design. That's where my care for UX, motion and component craft comes from — I like interfaces that feel considered all the way down to the focus ring.",
    ],
    caption: ['Brian Byrne', 'Front end & full stack'],
    facts: [
      { label: 'Based in', value: 'Oklahoma City' },
      { label: 'Working', value: 'Remote since 2019' },
      { label: 'Started in', value: 'Web & motion design' },
    ],
  },
  skills: { heading: 'Skills' },
  caseStudy: {
    titleSuffix: ' — Brian Byrne case study',
    back: { href: '/#work', label: 'All selected work' },
    more: { label: 'More', kicker: 'Back' },
    summaryLabel: 'Summary',
    summary: {
      problem: 'Problem',
      built: 'What I built',
      outcome: 'Outcome',
    },
    navHeading: 'On this page',
    backToTop: 'Back to top',
  },
  notFound: {
    heading: 'Page not found',
    linkLabel: 'Back to the home page',
  },
} as const;
