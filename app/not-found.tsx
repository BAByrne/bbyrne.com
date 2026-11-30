import Link from 'next/link';
import { site } from '../content/site';

export default function NotFound() {
  return (
    <div className="container">
      <h1>{site.notFound.heading}</h1>
      <p>
        <Link href="/">{site.notFound.linkLabel}</Link>
      </p>
    </div>
  );
}
