import type { ReactNode } from 'react';
import styles from './Stats.module.css';

export function Stats({ children }: { children: ReactNode }) {
  return <ul className={styles.stats}>{children}</ul>;
}

export function Stat({
  value,
  children,
}: {
  value: string;
  children: ReactNode;
}) {
  return (
    <li className={styles.stat}>
      <span className={styles.value}>{value}</span>
      <div className={styles.caption}>{children}</div>
    </li>
  );
}
