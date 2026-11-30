'use client';

import { useEffect, useLayoutEffect, useSyncExternalStore } from 'react';
import { site } from '../content/site';
import {
  applyTheme,
  chooseTheme,
  followSystemTheme,
  readStoredTheme,
  systemTheme,
} from '../lib/theme';
import { MoonIcon, SunIcon } from './icons';
import styles from './ThemeToggle.module.css';

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ['class'] });
  return () => observer.disconnect();
}

const isDark = () => document.documentElement.classList.contains('dark');
const isDarkOnServer = () => false;

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, isDark, isDarkOnServer);

  // The head script set these classes. React clears them on the development
  // remount, so re-apply them before paint. This is a no-op in production.
  useLayoutEffect(() => {
    document.documentElement.classList.add('js');
    applyTheme(readStoredTheme() ?? systemTheme());
  }, []);

  useEffect(() => followSystemTheme(), []);

  return (
    <button
      type="button"
      className={styles.toggle}
      aria-label={dark ? site.theme.toLight : site.theme.toDark}
      onClick={() => chooseTheme(dark ? 'light' : 'dark')}
    >
      <span className={styles.moon}>
        <MoonIcon />
      </span>
      <span className={styles.sun}>
        <SunIcon />
      </span>
    </button>
  );
}
