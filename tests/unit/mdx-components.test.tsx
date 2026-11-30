import { render, screen, within } from '@testing-library/react';
import { Decision } from '@/components/mdx/Decision';
import { Figure } from '@/components/mdx/Figure';
import { Note } from '@/components/mdx/Note';
import { Stat, Stats } from '@/components/mdx/Stats';
import { Step, Steps } from '@/components/mdx/Steps';
import { Milestone, Timeline } from '@/components/mdx/Timeline';
import { images } from '@/content/images';

describe('Steps', () => {
  it('renders an ol of li, each an h3 title then the body', () => {
    const { container } = render(
      <Steps>
        <Step title="First title">First body</Step>
        <Step title="Second title">Second body</Step>
        <Step title="Third title">Third body</Step>
      </Steps>,
    );
    const list = screen.getByRole('list');
    expect(list.tagName).toBe('OL');
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(3);
    const headings = screen.getAllByRole('heading', { level: 3 });
    expect(headings.map((h) => h.textContent)).toEqual([
      'First title',
      'Second title',
      'Third title',
    ]);
    items.forEach((item, i) => {
      expect(item.firstElementChild).toBe(headings[i]);
      expect(item.lastElementChild!.tagName).toBe('DIV');
    });
    expect(items[1]).toHaveTextContent('Second body');
    expect(container.querySelectorAll('h3')).toHaveLength(3);
  });
});

describe('Decision', () => {
  it('renders an h3 title then the body', () => {
    render(<Decision title="Decision title">Decision body</Decision>);
    const heading = screen.getByRole('heading', {
      level: 3,
      name: 'Decision title',
    });
    expect(heading.nextElementSibling).toHaveTextContent('Decision body');
  });
});

describe('Timeline', () => {
  it('renders an ol of li, each showing when before its text', () => {
    render(
      <Timeline>
        <Milestone when="Early">Early text</Milestone>
        <Milestone when="Late">Late text</Milestone>
      </Timeline>,
    );
    const list = screen.getByRole('list');
    expect(list.tagName).toBe('OL');
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    const [early, late] = items;
    expect(early!.firstElementChild).toHaveTextContent('Early');
    expect(early!.lastElementChild).toHaveTextContent('Early text');
    expect(late!.firstElementChild).toHaveTextContent('Late');
    expect(late!.lastElementChild).toHaveTextContent('Late text');
  });
});

describe('Stats', () => {
  it('renders a ul of li, each value before its caption', () => {
    render(
      <Stats>
        <Stat value="10x">Ten caption</Stat>
        <Stat value="20x">Twenty caption</Stat>
      </Stats>,
    );
    const list = screen.getByRole('list');
    expect(list.tagName).toBe('UL');
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]!.firstElementChild).toHaveTextContent('10x');
    expect(items[0]!.lastElementChild).toHaveTextContent('Ten caption');
    expect(items[1]!.firstElementChild).toHaveTextContent('20x');
    expect(items[1]!.lastElementChild).toHaveTextContent('Twenty caption');
  });
});

describe('Note', () => {
  it('renders its children and is not a blockquote', () => {
    const { container } = render(<Note>Note text</Note>);
    expect(screen.getByText('Note text')).toBeInTheDocument();
    expect(container.querySelector('blockquote')).toBeNull();
  });
});

describe('Figure', () => {
  it('renders the image with its alt, a caption and the default sizes', () => {
    const { container } = render(
      <Figure image={images.citeCheck} caption="Fixture caption" />,
    );
    const figure = screen.getByRole('figure');
    expect(within(figure).getByRole('img')).toHaveAttribute(
      'alt',
      images.citeCheck.alt,
    );
    expect(figure.querySelector('figcaption')).toHaveTextContent(
      'Fixture caption',
    );
    const avif = container.querySelector('source[type="image/avif"]');
    expect(avif).toHaveAttribute('sizes', '(max-width: 899px) 100vw, 800px');
  });
});
