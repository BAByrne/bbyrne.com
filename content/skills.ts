export type Skill = { name: string; detail?: string };
export type SkillGroup = { title: string; skills: readonly Skill[] };

export const skillGroups = [
  {
    title: 'Front end',
    skills: [
      { name: 'React' },
      { name: 'TypeScript' },
      { name: 'Next.js' },
      { name: 'Angular' },
      { name: 'Storybook & design systems' },
      { name: 'Office.js', detail: 'Word add-ins, OOXML' },
    ],
  },
  {
    title: 'Back end & integrations',
    skills: [
      { name: 'Node.js' },
      { name: 'PostgreSQL', detail: 'RDS / Aurora' },
      { name: 'Python / FastAPI' },
      { name: 'REST APIs' },
      { name: 'Slack apps', detail: 'Block Kit' },
    ],
  },
  {
    title: 'Cloud, DevOps & quality',
    skills: [
      { name: 'AWS', detail: 'Lambda, RDS, DynamoDB' },
      { name: 'Terraform' },
      { name: 'GitHub Actions CI/CD' },
      { name: 'Bash scripting' },
      { name: 'Vitest & TDD' },
    ],
  },
  {
    title: 'AI engineering',
    skills: [
      {
        name: 'AI-assisted development',
        detail: 'Claude Code, spec-driven plans, sub-agents, TDD',
      },
      { name: 'Automated agent workflows & custom skills' },
      { name: 'Self-hosted agents', detail: 'Hermes Agent on Raspberry Pi' },
      {
        name: 'Shipping AI features',
        detail: 'citation scoring, hallucination checks',
      },
    ],
  },
  {
    title: 'Design',
    skills: [
      { name: 'Figma & Claude Design' },
      {
        name: 'Adobe Creative Suite',
        detail: 'Photoshop, Illustrator, After Effects',
      },
      { name: 'UX, prototyping & motion' },
    ],
  },
] as const satisfies readonly SkillGroup[];
