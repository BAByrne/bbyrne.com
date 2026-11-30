export type Stat = {
  label: string;
  value: string;
  unit?: string;
  caption: string;
};

export const stats = [
  {
    label: 'Quality',
    value: '5% → 85%',
    caption: 'Test coverage, raised from ~5% to 85%',
  },
  {
    label: 'Reliability',
    value: '−50%',
    caption: 'Incidents and rollbacks, cut in half',
  },
  {
    label: 'Speed',
    value: '25 → 6',
    unit: 'min',
    caption: 'CI pipeline time',
  },
  {
    label: 'Leadership',
    value: '9',
    unit: 'engineers',
    caption: 'Led 5 and mentored 4, at Clearbrief and Vieux',
  },
] as const satisfies readonly Stat[];
