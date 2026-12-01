import { analyticsScript } from '../lib/analytics-script';

// Renders the inline loader, or nothing when analytics is off.
export function Analytics({
  measurementId,
  hosts,
  enabled,
}: {
  measurementId: string;
  hosts: readonly string[];
  enabled: boolean;
}) {
  if (!enabled || !measurementId) return null;
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: analyticsScript({ measurementId, hosts }),
      }}
    />
  );
}
