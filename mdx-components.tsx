import type { MDXComponents } from 'mdx/types';
import { Decision } from './components/mdx/Decision';
import { Figure } from './components/mdx/Figure';
import { Note } from './components/mdx/Note';
import { Stat, Stats } from './components/mdx/Stats';
import { Step, Steps } from './components/mdx/Steps';
import { Milestone, Timeline } from './components/mdx/Timeline';

export function useMDXComponents(): MDXComponents {
  return {
    Steps,
    Step,
    Decision,
    Timeline,
    Milestone,
    Stats,
    Stat,
    Note,
    Figure,
  };
}
