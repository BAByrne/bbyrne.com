import { ArrowRightIcon, ArrowUpRightIcon } from './icons';
import styles from './Arrow.module.css';

// Nudges up and to the right when the link around it is hovered.
export function Arrow({ direction }: { direction: 'right' | 'up-right' }) {
  return (
    <span className={styles.arrow}>
      {direction === 'right' ? <ArrowRightIcon /> : <ArrowUpRightIcon />}
    </span>
  );
}
