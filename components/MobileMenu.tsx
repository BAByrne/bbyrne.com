'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import type { NavItem } from '../content/site';
import { MenuIcon } from './icons';
import styles from './MobileMenu.module.css';

type Props = { items: readonly NavItem[]; label: string; navLabel: string };

export function MobileMenu({ items, label, navLabel }: Props) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const navId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <>
      <button
        ref={button}
        type="button"
        className={styles.button}
        aria-label={label}
        aria-expanded={open}
        aria-controls={navId}
        onClick={() => setOpen(!open)}
      >
        <MenuIcon />
      </button>
      <nav
        id={navId}
        aria-label={navLabel}
        className={styles.nav}
        data-open={open ? '' : undefined}
      >
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={styles.link}
            onClick={() => setOpen(false)}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
