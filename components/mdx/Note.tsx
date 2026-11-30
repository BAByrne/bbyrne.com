import type { ReactNode } from 'react';
import styles from './Note.module.css';

export function Note({ children }: { children: ReactNode }) {
  return <div className={styles.note}>{children}</div>;
}
