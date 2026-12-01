import { site } from '../content/site';
import { analyticsAttributes } from '../lib/analytics';
import { LinkButton } from './Button';
import { EmailButton } from './EmailButton';
import { DownloadIcon } from './icons';
import styles from './Footer.module.css';

export function Footer() {
  const { resume, links, footer, email } = site;
  return (
    <div className="container">
      <footer id="contact" className={styles.footer}>
        <h2 className={styles.heading}>{footer.heading}</h2>
        <p className={styles.lede}>{footer.lede}</p>
        <div className={styles.actions}>
          <EmailButton
            address={email.address}
            href={email.href}
            copyLabel={email.copyLabel}
            copied={email.copied}
            copiedAnnouncement={email.copiedAnnouncement}
            failedAnnouncement={email.failedAnnouncement}
            linkAttributes={analyticsAttributes(
              { name: 'contact_email', method: 'link' },
              'footer',
            )}
            copyAttributes={analyticsAttributes(
              { name: 'contact_email', method: 'copy' },
              'footer',
            )}
          />
          <LinkButton
            className={styles.action}
            href={resume.href}
            icon={<DownloadIcon />}
            download
            {...analyticsAttributes({ name: 'resume_download' }, 'footer')}
          >
            <span className={styles.long}>{resume.footerLabel}</span>
            <span className={styles.short}>{resume.label}</span>
          </LinkButton>
          <LinkButton
            className={styles.action}
            href={links.linkedin.href}
            {...analyticsAttributes(
              { name: 'profile_click', profile: 'linkedin' },
              'footer',
            )}
          >
            {links.linkedin.label}
          </LinkButton>
          <LinkButton
            className={styles.action}
            href={links.github.href}
            {...analyticsAttributes(
              { name: 'profile_click', profile: 'github' },
              'footer',
            )}
          >
            <span className={styles.long}>{links.github.label}</span>
            <span className={styles.short}>{links.github.shortLabel}</span>
          </LinkButton>
        </div>
        <div className={styles.bottom}>
          <span>{footer.copyright}</span>
          <a className={styles.credit} href={links.repo}>
            {footer.credit}
          </a>
        </div>
      </footer>
    </div>
  );
}
