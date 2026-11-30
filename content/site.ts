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
  theme: {
    toDark: 'Switch to dark theme',
    toLight: 'Switch to light theme',
  },
} as const;
