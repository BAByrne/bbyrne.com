import { render, screen, within } from '@testing-library/react';
import { Skills } from '../../components/Skills';
import { site } from '../../content/site';
import { skillGroups, type Skill } from '../../content/skills';

describe('Skills', () => {
  it('is a section labelled by its h2', () => {
    const { container } = render(<Skills />);
    const section = container.querySelector('section#skills')!;
    const heading = screen.getByRole('heading', {
      level: 2,
      name: site.skills.heading,
    });
    expect(section).toHaveAttribute('aria-labelledby', heading.id);
  });

  it('has one h3 per group in order, each followed by its skills list', () => {
    render(<Skills />);
    const headings = screen.getAllByRole('heading', { level: 3 });
    expect(headings.map((h) => h.textContent)).toEqual(
      skillGroups.map((g) => g.title),
    );
    skillGroups.forEach((group, i) => {
      const list = headings[i]!.nextElementSibling!;
      expect(list.tagName).toBe('UL');
      const items = within(list as HTMLElement).getAllByRole('listitem');
      expect(items).toHaveLength(group.skills.length);
      (group.skills as readonly Skill[]).forEach((skill, j) => {
        expect(items[j]).toHaveTextContent(skill.name);
        if (skill.detail) expect(items[j]).toHaveTextContent(skill.detail);
        else expect(items[j]!.textContent).toBe(skill.name);
      });
    });
  });
});
