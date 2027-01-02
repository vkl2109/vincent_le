import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import styles from './TextScramble.module.css';

const GLYPHS = '!<>-_\\/[]{}=+*^?#';

interface Cell {
  char: string;
  scrambled: boolean;
}

function randomGlyph() {
  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)] ?? '#';
}

/** Resolves `text` out of random glyphs, one character at a time. */
export function TextScramble({ text, className }: { text: string; className?: string }) {
  const reduceMotion = usePrefersReducedMotion();
  const [cells, setCells] = useState<Cell[]>(() =>
    [...text].map(() => ({ char: '', scrambled: false })),
  );

  useEffect(() => {
    if (reduceMotion) return;
    const queue = [...text].map((to) => {
      const start = Math.floor(Math.random() * 40);
      return { to, start, end: start + Math.floor(Math.random() * 40), glyph: randomGlyph() };
    });
    let frame = 0;
    let raf = 0;
    const tick = () => {
      let done = 0;
      const next = queue.map((q) => {
        if (frame >= q.end) {
          done++;
          return { char: q.to, scrambled: false };
        }
        if (frame >= q.start) {
          if (Math.random() < 0.28) q.glyph = randomGlyph();
          return { char: q.glyph, scrambled: true };
        }
        return { char: '', scrambled: false };
      });
      setCells(next);
      frame++;
      if (done < queue.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, reduceMotion]);

  return (
    <p className={`${styles.scramble} ${className ?? ''}`}>
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true">
        {reduceMotion
          ? text
          : cells.map((c, i) => (
              <span key={i} className={c.scrambled ? styles.dud : undefined}>
                {c.char}
              </span>
            ))}
      </span>
    </p>
  );
}
