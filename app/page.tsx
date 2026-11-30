import { site } from '../content/site';
import styles from './page.module.css';

export default function Home() {
  return (
    <div className="container">
      <h1 className={styles.hero}>{site.name}</h1>
      <p>{site.placeholder.lede}</p>
    </div>
  );
}
