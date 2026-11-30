import { site } from '../content/site';
import { withBasePath } from '../lib/base-path';
import { Arrow } from './Arrow';
import styles from './BackCard.module.css';

export function BackCard() {
  const { back, more } = site.caseStudy;
  return (
    <nav aria-label={more.label} className={styles.wrap}>
      <a href={withBasePath(back.href)} className={styles.link}>
        <span>
          <span className={styles.kicker}>{more.kicker}</span>
          <span className={styles.label}>{back.label}</span>
        </span>
        <span className={styles.arrow}>
          <Arrow direction="left" size={22} />
        </span>
      </a>
    </nav>
  );
}
