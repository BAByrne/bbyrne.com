'use client';

import { useEffect, useRef, useState } from 'react';
import { activeSection, type SectionLink } from '../lib/active-section';
import { ArrowUpIcon } from './icons';
import styles from './CaseStudyNav.module.css';

type Props = {
  items: readonly SectionLink[];
  heading: string;
  backToTop: string;
};

// How long a click holds the highlight while the browser scrolls to the target.
const LOCK_MS = 1200;
// Scrolling that continues past the lock extends it to this long after the
// latest scroll event.
const SETTLE_MS = 150;
// Within this many pixels of the end counts as the bottom of the page.
const BOTTOM_SLACK = 4;

// A named helper, so the clock is read in event handlers only.
function now() {
  return Date.now();
}

export function CaseStudyNav({ items, heading, backToTop }: Props) {
  const [current, setCurrent] = useState<string | null>(null);
  const lockedUntil = useRef(0);
  const frame = useRef<number | undefined>(undefined);
  const onLock = useRef<() => void>(() => {});
  const lockTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  useEffect(() => {
    function update() {
      frame.current = undefined;
      const tops = items.map(({ id }) => {
        const section = document.getElementById(id);
        return section ? section.getBoundingClientRect().top : Infinity;
      });
      const atBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - BOTTOM_SLACK;
      const index = activeSection(tops, atBottom);
      setCurrent(items[index]?.id ?? null);
    }

    function schedule() {
      if (frame.current === undefined) {
        frame.current = requestAnimationFrame(update);
      }
    }

    // Recomputes once when the lock ends, since a scroll inside the lock
    // schedules nothing.
    function recomputeAtLockEnd() {
      clearTimeout(lockTimer.current);
      lockTimer.current = setTimeout(
        () => {
          lockTimer.current = undefined;
          if (now() < lockedUntil.current) recomputeAtLockEnd();
          else schedule();
        },
        Math.max(0, lockedUntil.current - now()) + 1,
      );
    }
    onLock.current = recomputeAtLockEnd;

    function onScroll() {
      const at = now();
      if (at < lockedUntil.current) {
        // The page is still moving to a clicked section.
        lockedUntil.current = Math.max(lockedUntil.current, at + SETTLE_MS);
        recomputeAtLockEnd();
        return;
      }
      schedule();
    }

    schedule();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', schedule);
      if (frame.current !== undefined) cancelAnimationFrame(frame.current);
      clearTimeout(lockTimer.current);
      lockTimer.current = undefined;
      // Without this, a re-run of the effect would see a stale pending frame.
      frame.current = undefined;
    };
  }, [items]);

  function select(id: string) {
    if (frame.current !== undefined) {
      cancelAnimationFrame(frame.current);
      frame.current = undefined;
    }
    lockedUntil.current = now() + LOCK_MS;
    onLock.current();
    setCurrent(id);
  }

  return (
    <nav aria-labelledby="case-study-nav-heading" className={styles.nav}>
      <h2 id="case-study-nav-heading" className={styles.heading}>
        {heading}
      </h2>
      <ol className={styles.list}>
        {items.map(({ id, label }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className={styles.link}
              aria-current={current === id ? 'location' : undefined}
              onClick={() => select(id)}
            >
              {label}
            </a>
          </li>
        ))}
      </ol>
      <a
        href="#top"
        className={styles.top}
        onClick={() => {
          if (items[0]) select(items[0].id);
        }}
      >
        <ArrowUpIcon />
        {backToTop}
      </a>
    </nav>
  );
}
