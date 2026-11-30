import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from './icons';
import styles from './Arrow.module.css';

type ArrowProps = {
  direction: 'right' | 'up-right' | 'left';
  size?: 16 | 22;
};

// Nudges in its own direction when the link around it is hovered.
export function Arrow({ direction, size = 16 }: ArrowProps) {
  const Icon =
    direction === 'right'
      ? ArrowRightIcon
      : direction === 'left'
        ? ArrowLeftIcon
        : ArrowUpRightIcon;
  return (
    <span className={direction === 'left' ? styles.left : styles.arrow}>
      <Icon size={size} />
    </span>
  );
}
