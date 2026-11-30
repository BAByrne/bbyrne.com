import { images } from '../content/images';
import { site } from '../content/site';
import { Picture } from './Picture';
import styles from './About.module.css';

export function About() {
  const { heading, paragraphs, caption, facts } = site.about;
  return (
    <section id="about" aria-labelledby="about-title" className={styles.about}>
      <div className={`container ${styles.layout}`}>
        <figure className={styles.figure}>
          <Picture
            image={images.portrait}
            small={images.headshot}
            className={styles.picture}
          />
          <figcaption className={styles.caption}>
            <span>{caption[0]}</span>
            <span>{caption[1]}</span>
          </figcaption>
        </figure>
        <div className={styles.text}>
          <h2 id="about-title" className={styles.heading}>
            {heading}
          </h2>
          {paragraphs.map((paragraph, i) => (
            <p key={paragraph} className={i > 0 ? styles.muted : undefined}>
              {paragraph}
            </p>
          ))}
          <dl className={styles.facts}>
            {facts.map((fact) => (
              <div key={fact.label} className={styles.fact}>
                <dt className={styles.label}>{fact.label}</dt>
                <dd className={styles.value}>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
