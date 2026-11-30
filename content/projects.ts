export type ProjectLink = { label: string; href: string };

export type Project = {
  id: string;
  number: string;
  org: string;
  badge?: string;
  title: string;
  problem: string;
  built: string;
  outcome: string;
  tags: readonly string[];
  links: readonly ProjectLink[];
  layout: 'featured' | 'half' | 'wide';
  caseStudy?: string;
  context?: { text: string; sourceLabel: string; sourceHref: string };
};

export const projects: readonly Project[] = [
  {
    id: 'cite-check-report',
    number: '01',
    org: 'Clearbrief · Full stack',
    badge: 'Featured in Business Insider',
    title: 'Cite Check Report',
    problem:
      "Attorneys had no way to prove they'd checked a brief's citations before filing it or handing it to a partner.",
    built:
      'A shareable report, end to end as PM and engineer: UX, Word add-in flow, API and web report.',
    outcome:
      'Available to 16,000+ users at thousands of firms; featured by Business Insider.',
    tags: ['React', 'TypeScript', 'API design', 'UX'],
    links: [
      {
        label: 'Business Insider feature',
        href: 'https://www.businessinsider.com/lawyers-legal-tech-companies-fight-ai-chatgpt-hallucinations-2025-12',
      },
    ],
    layout: 'featured',
    caseStudy: 'cite-check-report',
  },
  {
    id: 'live-tail',
    number: '02',
    org: 'AWS · CloudWatch Logs',
    title: 'Live Tail',
    problem:
      'Engineers needed to watch their logs as they arrived, in real time, and still find the lines that mattered.',
    built:
      'The Live Tail console UI: a real-time table with filtering and interactive rows in virtualized lists. Front-end point person for its WebSocket communication.',
    outcome:
      'Launched in June 2023, it stays responsive while hundreds of log events a second arrive and render on screen.',
    tags: ['React', 'TypeScript', 'WebSockets'],
    links: [],
    layout: 'half',
  },
  {
    id: 'log-group-selector',
    number: '03',
    org: 'AWS · CloudWatch Logs · Cloudscape',
    title: 'Log Group Selector',
    problem:
      'Console users needed a fast way to find and select one log group — or many.',
    built:
      'A Cloudscape component, built in Storybook, with a quick-find dropdown plus an advanced modal: a sortable, paginated table with search and and/or filtering on log-group metadata.',
    outcome: 'Adopted beyond CloudWatch, in other AWS consoles such as Lambda.',
    tags: ['React', 'Cloudscape', 'Storybook'],
    links: [],
    layout: 'half',
  },
  {
    id: 'vieux-component-library',
    number: '04',
    org: 'Vieux & Associates → AEM',
    title: 'Front-end component library, from scratch',
    problem: 'No shared UI foundation — each product rebuilt the same pieces.',
    built:
      "The company's component library, from the first token to documented components.",
    outcome: "Adopted across AEM's companies after AEM acquired Vieux.",
    tags: [],
    links: [],
    layout: 'wide',
  },
];
