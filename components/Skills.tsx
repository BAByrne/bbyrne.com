import { site } from '../content/site';
import { skillGroups, type SkillGroup } from '../content/skills';
import styles from './Skills.module.css';

export function Skills() {
  return (
    <div className="container">
      <section
        id="skills"
        aria-labelledby="skills-title"
        className={styles.skills}
      >
        <h2 id="skills-title" className={styles.heading}>
          {site.skills.heading}
        </h2>
        <div className={styles.grid}>
          {(skillGroups as readonly SkillGroup[]).map((group) => (
            <div key={group.title}>
              <h3 className={styles.title}>{group.title}</h3>
              <ul className={styles.list}>
                {group.skills.map((skill) => (
                  <li key={skill.name} className={styles.item}>
                    {skill.name}
                    {skill.detail ? (
                      <span className={styles.detail}> — {skill.detail}</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
