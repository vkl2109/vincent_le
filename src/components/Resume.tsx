import { contact, education, experience, skills } from '../data/content'
import { Section } from './Section'
import styles from './Resume.module.css'

export function Resume() {
  return (
    <Section
      id="resume"
      title="Résumé"
      aside={
        <a className={styles.download} href={contact.resume} download="Vincent_Le_Resume.pdf">
          Download PDF
        </a>
      }
    >
      <div className={styles.grid}>
        <div>
          <h3 className={styles.label}>Experience</h3>
          <ol className={styles.timeline}>
            {experience.map((r) => (
              <li key={`${r.company}-${r.position}`}>
                <p className={styles.dates}>{r.dates}</p>
                <p className={styles.position}>{r.position}</p>
                <p className={styles.company}>{r.company}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className={styles.side}>
          <div>
            <h3 className={styles.label}>Education</h3>
            <p className={styles.position}>{education.school}</p>
            {education.degrees.map((d) => (
              <p key={d} className={styles.company}>
                {d}
              </p>
            ))}
          </div>
          <div>
            <h3 className={styles.label}>Skills</h3>
            <dl className={styles.skills}>
              {skills.map((g) => (
                <div key={g.category}>
                  <dt>{g.category}</dt>
                  <dd>{g.items.join(', ')}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </Section>
  )
}
