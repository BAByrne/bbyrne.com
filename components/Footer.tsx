import { site } from '../content/site';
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
          />
          <LinkButton
            className={styles.action}
            href={resume.href}
            icon={<DownloadIcon />}
            download
          >
            <span className={styles.long}>{resume.footerLabel}</span>
            <span className={styles.short}>{resume.label}</span>
          </LinkButton>
          <LinkButton className={styles.action} href={links.linkedin.href}>
            {links.linkedin.label}
          </LinkButton>
          <LinkButton className={styles.action} href={links.github.href}>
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
