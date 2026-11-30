import { site } from '../content/site';
import type { CaseStudyFrontmatter } from '../lib/case-studies';
import styles from './CaseStudySummary.module.css';

export function CaseStudySummary({
  summary,
}: {
  summary: CaseStudyFrontmatter['summary'];
}) {
  const { caseStudy } = site;
  const cards = [
    { label: caseStudy.summary.problem, text: summary.problem },
    { label: caseStudy.summary.built, text: summary.built },
    { label: caseStudy.summary.outcome, text: summary.outcome },
  ];
  return (
    <section aria-label={caseStudy.summaryLabel} className={styles.summary}>
      {cards.map((card) => (
        <div key={card.label} className={styles.card}>
          <h2 className={styles.label}>{card.label}</h2>
          <p className={styles.text}>{card.text}</p>
        </div>
      ))}
    </section>
  );
}
