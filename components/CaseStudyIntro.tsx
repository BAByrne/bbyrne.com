import { site } from '../content/site';
import { withBasePath } from '../lib/base-path';
import type { CaseStudyFrontmatter } from '../lib/case-studies';
import { Arrow } from './Arrow';
import styles from './CaseStudyIntro.module.css';
import motion from '../styles/motion.module.css';

export function CaseStudyIntro({
  frontmatter,
}: {
  frontmatter: CaseStudyFrontmatter;
}) {
  const { back } = site.caseStudy;
  return (
    <header id="top" className={styles.intro}>
      <a href={withBasePath(back.href)} className={styles.back}>
        <Arrow direction="left" />
        {back.label}
      </a>
      <p className={`${styles.kicker} ${motion.rise}`}>{frontmatter.kicker}</p>
      <h1 id="case-study-title" className={`${styles.title} ${motion.rise}`}>
        {frontmatter.title}
      </h1>
      <p className={`${styles.lede} ${motion.rise}`}>{frontmatter.lede}</p>
      <dl className={`${styles.meta} ${motion.rise}`}>
        {frontmatter.meta.map((item) => (
          <div key={item.label} className={styles.item}>
            <dt className={styles.label}>{item.label}</dt>
            <dd className={styles.value}>
              {item.href ? (
                <a href={item.href} className={styles.link}>
                  {item.value}
                </a>
              ) : (
                item.value
              )}
            </dd>
          </div>
        ))}
      </dl>
    </header>
  );
}
