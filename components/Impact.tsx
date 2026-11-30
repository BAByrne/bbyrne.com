import { site } from '../content/site';
import { stats, type Stat } from '../content/stats';
import styles from './Impact.module.css';

export function Impact() {
  return (
    <section
      id="impact"
      aria-labelledby="impact-title"
      className={styles.impact}
    >
      <div className="container">
        <h2 id="impact-title" className={styles.heading}>
          {site.impact.heading}
        </h2>
        <ul className={styles.list}>
          {(stats as readonly Stat[]).map((stat) => (
            <li key={stat.label} className={styles.item}>
              <span className={styles.label}>{stat.label}</span>
              <span className={styles.value}>
                {stat.value}
                {stat.unit ? (
                  <span className={styles.unit}> {stat.unit}</span>
                ) : null}
              </span>
              <span className={styles.caption}>{stat.caption}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
