import type { ReactNode } from 'react';
import styles from './Timeline.module.css';

export function Timeline({ children }: { children: ReactNode }) {
  return <ol className={styles.timeline}>{children}</ol>;
}

export function Milestone({
  when,
  children,
}: {
  when: string;
  children: ReactNode;
}) {
  return (
    <li className={styles.milestone}>
      <span className={styles.when}>{when}</span>
      <div className={styles.text}>{children}</div>
    </li>
  );
}
