import { render, screen, within } from '@testing-library/react';
import { Impact } from '../../components/Impact';
import { site } from '../../content/site';
import { stats, type Stat } from '../../content/stats';

describe('Impact', () => {
  it('is a section labelled by its h2, with a list of the stats', () => {
    const { container } = render(<Impact />);
    const section = container.querySelector('section#impact')!;
    expect(section).not.toBeNull();
    const heading = screen.getByRole('heading', {
      level: 2,
      name: site.impact.heading,
    });
    expect(section).toHaveAttribute('aria-labelledby', heading.id);
    const items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items).toHaveLength(stats.length);
  });

  it('shows label, value with unit, then caption in each item', () => {
    render(<Impact />);
    const items = screen.getAllByRole('listitem');
    (stats as readonly Stat[]).forEach((stat, i) => {
      const item = items[i]!;
      const unit = stat.unit ? ` ${stat.unit}` : '';
      const text = item.textContent!;
      const label = text.indexOf(stat.label);
      const value = text.indexOf(`${stat.value}${unit}`);
      const caption = text.indexOf(stat.caption);
      expect(label).toBeGreaterThanOrEqual(0);
      expect(value).toBeGreaterThan(label);
      expect(caption).toBeGreaterThan(value);
    });
  });
});
