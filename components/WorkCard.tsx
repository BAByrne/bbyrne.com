import { images } from '../content/images';
import type { Project } from '../content/projects';
import { site } from '../content/site';
import { Arrow } from './Arrow';
import { Picture } from './Picture';
import styles from './WorkCard.module.css';

const { rows, businessInsider } = site.work;

export function WorkCard({ project }: { project: Project }) {
  const featured = project.layout === 'featured';
  const classes = [styles.card, styles[project.layout]].join(' ');
  const details = [
    [rows.problem, project.problem],
    [rows.built, project.built],
    [rows.outcome, project.outcome],
  ] as const;

  return (
    <article className={classes}>
      <div className={styles.body}>
        <div className={styles.meta}>
          <span>{project.number}</span>
          <span aria-hidden="true">/</span>
          <span>{project.org}</span>
          {project.badge && (
            <span className={styles.badge}>{project.badge}</span>
          )}
        </div>
        <h3 className={styles.title}>{project.title}</h3>
        <dl className={styles.rows}>
          {details.map(([label, text]) => (
            <div key={label} className={styles.row}>
              <dt className={styles.label}>{label}</dt>
              <dd className={styles.text}>{text}</dd>
            </div>
          ))}
        </dl>
        {project.context && (
          <p className={styles.context}>
            {project.context.text}{' '}
            <a href={project.context.sourceHref} className={styles.link}>
              {project.context.sourceLabel}
              <Arrow direction="up-right" />
            </a>
          </p>
        )}
        {project.tags.length > 0 && (
          <ul className={styles.tags}>
            {project.tags.map((tag) => (
              <li key={tag} className={styles.tag}>
                {tag}
              </li>
            ))}
          </ul>
        )}
        {project.links.length > 0 && (
          <div className={styles.links}>
            {project.links.map((link) => (
              <a key={link.href} href={link.href} className={styles.link}>
                {link.label}
                <Arrow direction="up-right" />
              </a>
            ))}
          </div>
        )}
      </div>
      {featured && (
        <figure className={styles.figure}>
          <div className={styles.frame}>
            <a href={businessInsider.href}>
              <Picture image={images.businessInsider} className={styles.shot} />
            </a>
          </div>
          <figcaption className={styles.caption}>
            {businessInsider.caption}
          </figcaption>
        </figure>
      )}
    </article>
  );
}
