'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckIcon, CopyIcon, MailIcon } from './icons';
import styles from './EmailButton.module.css';

type Props = {
  address: string;
  href: string;
  copyLabel: string;
  copied: string;
  copiedAnnouncement: string;
  failedAnnouncement: string;
  linkAttributes?: { [key: `data-${string}`]: string };
  copyAttributes?: { [key: `data-${string}`]: string };
};

const COPIED_MS = 2000;

export function EmailButton({
  address,
  href,
  copyLabel,
  copied,
  copiedAnnouncement,
  failedAnnouncement,
  linkAttributes,
  copyAttributes,
}: Props) {
  const [showCopied, setShowCopied] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const frame = useRef<number>(undefined);
  // Identifies the latest click, so a slow earlier write cannot overwrite it.
  const latest = useRef(0);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      cancelAnimationFrame(frame.current ?? 0);
    },
    [],
  );

  async function copy() {
    const click = ++latest.current;
    clearTimeout(timer.current);
    cancelAnimationFrame(frame.current ?? 0);
    // Empty the region first: text set to what it already holds is not
    // announced again.
    setAnnouncement('');
    let succeeded = false;
    try {
      await navigator.clipboard.writeText(address);
      succeeded = true;
    } catch {
      succeeded = false;
    }
    if (click !== latest.current) return;
    setShowCopied(succeeded);
    if (succeeded) {
      timer.current = setTimeout(() => {
        setShowCopied(false);
        setAnnouncement('');
      }, COPIED_MS);
    }
    frame.current = requestAnimationFrame(() =>
      setAnnouncement(succeeded ? copiedAnnouncement : failedAnnouncement),
    );
  }

  return (
    <div className={styles.split}>
      <a
        {...linkAttributes}
        href={href}
        className={`${styles.part} ${styles.link}`}
      >
        <MailIcon />
        {address}
      </a>
      <span aria-hidden="true" className={styles.divider} />
      <button
        {...copyAttributes}
        type="button"
        className={`${styles.part} ${styles.copy}`}
        aria-label={copyLabel}
        title={copyLabel}
        onClick={copy}
      >
        {showCopied ? (
          <>
            <CheckIcon />
            <span>{copied}</span>
          </>
        ) : (
          <CopyIcon />
        )}
      </button>
      <span role="status" aria-live="polite" className={styles.hidden}>
        {announcement}
      </span>
    </div>
  );
}
