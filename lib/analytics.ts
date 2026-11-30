export type Placement = 'header' | 'hero' | 'footer';

export type AnalyticsEvent =
  | { name: 'resume_download' }
  | { name: 'contact_email'; method: 'link' | 'copy' }
  | { name: 'profile_click'; profile: 'linkedin' | 'github' };

// Data attributes the inline loader reads on click. Parameter names are
// kebab-case here and become snake_case in the event.
export function analyticsAttributes(
  event: AnalyticsEvent,
  placement: Placement,
): Record<`data-analytics${string}`, string> {
  const { name, ...params } = event;
  const attrs: Record<`data-analytics${string}`, string> = {
    'data-analytics': name,
  };
  for (const [key, value] of Object.entries(params)) {
    attrs[`data-analytics-${key.replace(/_/g, '-')}`] = value;
  }
  attrs['data-analytics-placement'] = placement;
  return attrs;
}
