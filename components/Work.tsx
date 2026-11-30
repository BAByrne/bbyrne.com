import { projects } from '../content/projects';
import { site } from '../content/site';
import { WorkCard } from './WorkCard';
import styles from './Work.module.css';

export function Work() {
  const { heading, kicker } = site.work;
  return (
    <section id="work" aria-labelledby="work-title" className={styles.work}>
      <div className="container">
        <div className={styles.header}>
          <h2 id="work-title" className={styles.heading}>
            {heading}
          </h2>
          <p className={styles.kicker}>{kicker}</p>
        </div>
        <div className={styles.grid}>
          {projects.map((project) => (
            <WorkCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
