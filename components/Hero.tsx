import { site } from '../content/site';
import { analyticsAttributes } from '../lib/analytics';
import { Arrow } from './Arrow';
import { LinkButton } from './Button';
import { DownloadIcon } from './icons';
import styles from './Hero.module.css';
import motion from '../styles/motion.module.css';

export function Hero() {
  const { hero, resume, links, email } = site;
  return (
    <section id="top" aria-labelledby="hero-title" className={styles.hero}>
      <div className="container">
        <div className={`${styles.pill} ${motion.rise}`}>
          <span className={styles.dot} aria-hidden="true" />
          <span>{hero.status}</span>
          <span className={styles.long}> · {hero.detail}</span>
        </div>
        <h1 id="hero-title" className={`${styles.title} ${motion.rise}`}>
          {hero.title} <span className={styles.muted}>{hero.titleMuted}</span>
        </h1>
        <div className={`${styles.ledeBlock} ${motion.rise}`}>
          <p className={styles.lede}>{hero.lede}</p>
          <p className={styles.detail}>{hero.detail}</p>
        </div>
        <div className={`${styles.actions} ${motion.rise}`}>
          <LinkButton
            className={styles.resume}
            variant="primary"
            href={resume.href}
            icon={<DownloadIcon size={18} />}
            download
            {...analyticsAttributes({ name: 'resume_download' }, 'hero')}
          >
            {hero.resumeLabel}
          </LinkButton>
          <LinkButton
            className={styles.action}
            href={links.linkedin.href}
            {...analyticsAttributes(
              { name: 'profile_click', profile: 'linkedin' },
              'hero',
            )}
          >
            {links.linkedin.label}
            <span className={styles.long}>
              <Arrow direction="up-right" />
            </span>
          </LinkButton>
          <LinkButton
            className={styles.action}
            href={links.github.href}
            {...analyticsAttributes(
              { name: 'profile_click', profile: 'github' },
              'hero',
            )}
          >
            {links.github.shortLabel}
            <span className={styles.long}>
              <Arrow direction="up-right" />
            </span>
          </LinkButton>
          <LinkButton
            className={styles.action}
            href={email.href}
            {...analyticsAttributes(
              { name: 'contact_email', method: 'link' },
              'hero',
            )}
          >
            <span className={styles.long}>{email.address}</span>
            <span className={styles.short}>{email.shortLabel}</span>
          </LinkButton>
        </div>
        <dl className={`${styles.strip} ${motion.rise}`}>
          {hero.strip.map((item) => (
            <div key={item.label} className={styles.entry}>
              <dt className={styles.label}>{item.label}</dt>
              <dd className={styles.value}>
                {item.name}
                <span className={styles.muted}> · {item.detail}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
