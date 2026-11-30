import Link from 'next/link';
import { site } from '../content/site';
import { LinkButton } from './Button';
import { DownloadIcon } from './icons';
import { MobileMenu } from './MobileMenu';
import { ThemeToggle } from './ThemeToggle';
import styles from './Header.module.css';

export function Header() {
  return (
    <div className="container">
      <header className={styles.header}>
        <Link href="/" className={styles.brand}>
          <span className={styles.mark} aria-hidden="true">
            {site.mark}
          </span>
          <span>{site.name}</span>
        </Link>
        <nav aria-label={site.navLabel} className={styles.nav}>
          {site.nav.map((item) => (
            <Link key={item.href} href={item.href} className={styles.navLink}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className={styles.actions}>
          <ThemeToggle />
          <span className={styles.resume}>
            <LinkButton
              href={site.resume.href}
              size="sm"
              icon={<DownloadIcon />}
              download
            >
              {site.resume.label}
            </LinkButton>
          </span>
        </div>
        <MobileMenu
          items={site.nav}
          label={site.menuLabel}
          navLabel={site.navLabel}
        />
      </header>
    </div>
  );
}
