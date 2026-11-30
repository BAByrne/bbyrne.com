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
  mark: 'BB',
  metadata: {
    title: 'Brian Byrne — Senior front-end & full-stack engineer',
    description:
      'Portfolio of Brian Byrne, senior front-end and full-stack engineer.',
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
    lede: "Hiring for a senior or staff front-end / full-stack role? I'd like to hear about it.",
    copyright: '© Brian Byrne',
    credit: 'Built with Next.js, TypeScript and Claude Code',
  },
  theme: {
    toDark: 'Switch to dark theme',
    toLight: 'Switch to light theme',
  },
  placeholder: {
    lede: 'Senior front-end & full-stack engineer. New site in progress.',
  },
  notFound: {
    heading: 'Page not found',
    linkLabel: 'Back to the home page',
  },
} as const;
