/**
 * Prefixes the site's base path to a root-relative path. Anything else (an
 * absolute URL, a protocol-relative URL, a fragment, mailto:) is returned as is.
 * The base path is read at call time.
 */
export function withBasePath(path: string): string {
  if (!path.startsWith('/') || path.startsWith('//')) return path;
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}${path}`;
}
