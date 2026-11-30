import { site } from '../content/site';
import styles from './page.module.css';

export default function Home() {
  return (
    <div className="container">
      <h1 className={styles.hero}>{site.name}</h1>
      <p>Senior front-end &amp; full-stack engineer. New site in progress.</p>
    </div>
  );
}
