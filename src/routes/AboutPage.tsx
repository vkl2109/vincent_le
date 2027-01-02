import { useEffect } from 'react';
import { bio } from '../data/content';
import { AvatarFlip } from '../components/AvatarFlip';
import { TypingText } from '../components/TypingText';
import styles from './AboutPage.module.css';

export function AboutPage() {
  useEffect(() => {
    document.title = 'About, Vincent Le';
  }, []);

  return (
    <article className={styles.about}>
      <div className={styles.portrait}>
        <AvatarFlip size="lg" />
      </div>
      <div>
        <h1 className={styles.title}>About</h1>
        <TypingText paragraphs={bio} />
      </div>
    </article>
  );
}
