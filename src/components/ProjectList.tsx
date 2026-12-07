import type { Project } from '../data/content'
import styles from './ProjectList.module.css'

export function ProjectList({ projects }: { projects: readonly Project[] }) {
  return (
    <ul className={styles.list}>
      {projects.map((p) => (
        <li key={p.slug} className={styles.row}>
          <div className={styles.tile}>
            {p.image ? (
              <img src={p.image} alt={`${p.name} logo`} loading="lazy" decoding="async" />
            ) : (
              <span className={styles.initials} aria-hidden="true">{p.initials}</span>
            )}
          </div>
          <div className={styles.body}>
            <h3 className={styles.name}>{p.name}</h3>
            <p className={styles.slogan}>{p.slogan}</p>
            <p className={styles.description}>{p.description}</p>
            <p className={styles.stack}>
              <span className="visually-hidden">Built with </span>
              {p.stack.join(', ')}
            </p>
          </div>
          <ul className={styles.links} aria-label={`${p.name} links`}>
            {p.links.map((l) => (
              <li key={l.href}>
                <a href={l.href} target="_blank" rel="noreferrer">
                  {l.label}
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  )
}
