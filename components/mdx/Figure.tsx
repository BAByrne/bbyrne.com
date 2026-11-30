import type { SiteImage } from '@/content/images';
import { Picture } from '../Picture';
import styles from './Figure.module.css';

export function Figure({
  image,
  caption,
  sizes = '(max-width: 899px) 100vw, 800px',
}: {
  image: SiteImage;
  caption: string;
  sizes?: string;
}) {
  return (
    <figure className={styles.figure}>
      <div className={styles.frame}>
        <Picture image={image} sizes={sizes} className={styles.shot} />
      </div>
      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  );
}
