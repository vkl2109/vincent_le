import { Link } from '@tanstack/react-router';
import styles from './NotFoundPage.module.css';

export function NotFoundPage() {
  return (
    <div className={styles.wrap}>
      <p className={styles.code}>404</p>
      <h1 className={styles.title}>This page doesn't exist</h1>
      <p className={styles.body}>The address may be mistyped, or the page may have moved.</p>
      <Link to="/">Go to the home page</Link>
    </div>
  );
}
