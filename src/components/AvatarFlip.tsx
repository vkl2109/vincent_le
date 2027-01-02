import { useState } from 'react';
import portrait from '../assets/vincentle.webp';
import logo from '../assets/logo.webp';
import styles from './AvatarFlip.module.css';

export function AvatarFlip({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <button
      type="button"
      className={styles.flip}
      data-size={size}
      aria-pressed={flipped}
      aria-label="Flip portrait to show the VM monogram"
      onClick={() => setFlipped((f) => !f)}
    >
      <span className={styles.card} data-flipped={flipped}>
        <img
          className={styles.front}
          src={portrait}
          alt="Vincent Le in Columbia graduation regalia"
          width={599}
          height={599}
          fetchPriority="high"
        />
        <img className={styles.back} src={logo} alt="" width={320} height={321} />
      </span>
    </button>
  );
}
