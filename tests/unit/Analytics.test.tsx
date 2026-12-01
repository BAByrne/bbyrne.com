import { render } from '@testing-library/react';
import { Analytics } from '../../components/Analytics';
import { analyticsAttributes } from '../../lib/analytics';

const hosts = ['example.test'];

describe('Analytics', () => {
  it('renders nothing when disabled', () => {
    const { container } = render(
      <Analytics measurementId="G-TEST000000" hosts={hosts} enabled={false} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('renders nothing without a measurement id', () => {
    const { container } = render(
      <Analytics measurementId="" hosts={hosts} enabled />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('renders one inline script containing the id', () => {
    const { container } = render(
      <Analytics measurementId="G-TEST000000" hosts={hosts} enabled />,
    );
    const scripts = container.querySelectorAll('script');
    expect(scripts).toHaveLength(1);
    expect(scripts[0]!.textContent).toContain('G-TEST000000');
  });
});

describe('analyticsAttributes', () => {
  it('maps an event and placement to data attributes', () => {
    expect(
      analyticsAttributes({ name: 'contact_email', method: 'copy' }, 'footer'),
    ).toEqual({
      'data-analytics': 'contact_email',
      'data-analytics-method': 'copy',
      'data-analytics-placement': 'footer',
    });
  });

  it('handles an event with no parameters', () => {
    expect(analyticsAttributes({ name: 'resume_download' }, 'hero')).toEqual({
      'data-analytics': 'resume_download',
      'data-analytics-placement': 'hero',
    });
  });
});
