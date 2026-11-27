import { Link } from 'react-router'
import { contact } from '../data/content'
import { AvatarFlip } from './AvatarFlip'
import { TextScramble } from './TextScramble'
import styles from './Hero.module.css'

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.staff}>
        <AvatarFlip />
        <h1 id="hero-title" className={styles.name}>
          Vincent Le
        </h1>
      </div>
      <TextScramble className={styles.role} text="Full stack mobile & web developer" />
      <p className={styles.intro}>
        I build mobile and web apps, from event payments to AI chat. Columbia computer science, with a past life in
        music and clinical research.
      </p>
      <div className={styles.actions}>
        <a className={styles.primary} href={`mailto:${contact.email}`}>
          Email me
        </a>
        <Link className={styles.secondary} to="/portfolio">
          See my work
        </Link>
      </div>
    </section>
  )
}
