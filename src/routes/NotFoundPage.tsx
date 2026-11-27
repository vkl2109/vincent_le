import { Link } from 'react-router'
import styles from './NotFoundPage.module.css'

/** Rendered for unknown paths and, standalone, for router errors. */
export function NotFoundPage({ standalone = false }: { standalone?: boolean }) {
  const content = (
    <div className={styles.wrap}>
      <p className={styles.code}>404</p>
      <h1 className={styles.title}>This page doesn't exist</h1>
      <p className={styles.body}>The address may be mistyped, or the page may have moved.</p>
      {standalone ? <a href="/">Go to the home page</a> : <Link to="/">Go to the home page</Link>}
    </div>
  )
  return standalone ? <main>{content}</main> : content
}
