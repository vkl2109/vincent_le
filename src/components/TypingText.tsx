import { useEffect, useMemo, useState } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import styles from './TypingText.module.css';

const CHARS_PER_SECOND = 140;

/**
 * Types out paragraphs like a terminal. The full text is always in the DOM for
 * screen readers and search; the typed copy is decorative and can be skipped.
 */
export function TypingText({ paragraphs }: { paragraphs: readonly string[] }) {
  const reduceMotion = usePrefersReducedMotion();
  // Character offset at which each paragraph starts.
  const offsets = useMemo(
    () =>
      paragraphs.reduce<number[]>(
        (acc, _p, i) => [
          ...acc,
          i === 0 ? 0 : (acc[i - 1] ?? 0) + (paragraphs[i - 1]?.length ?? 0),
        ],
        [],
      ),
    [paragraphs],
  );
  const total = (offsets.at(-1) ?? 0) + (paragraphs.at(-1)?.length ?? 0);
  const [typed, setTyped] = useState(0);
  const [skipped, setSkipped] = useState(false);
  const done = reduceMotion || skipped || typed >= total;

  useEffect(() => {
    if (done) return;
    let raf = 0;
    let start: number | undefined;
    const tick = (t: number) => {
      start ??= t;
      const n = Math.min(total, Math.floor(((t - start) / 1000) * CHARS_PER_SECOND));
      setTyped(n);
      if (n < total) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [done, total]);

  const visible = done ? total : typed;

  return (
    <div className={styles.wrap}>
      <div className="visually-hidden">
        {paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <div className={styles.text} aria-hidden="true">
        {paragraphs.map((p, i) => {
          const local = visible - (offsets[i] ?? 0);
          const shown = p.slice(0, Math.max(0, local));
          const isCurrent = !done && local >= 0 && local < p.length;
          return (
            <p key={p}>
              {shown}
              {isCurrent ? <span className={styles.caret} /> : null}
              {/* Reserve the paragraph's final height so the page doesn't jump while typing. */}
              <span className={styles.ghost}>{p.slice(shown.length)}</span>
            </p>
          );
        })}
      </div>
      {done ? null : (
        <button type="button" className={styles.skip} onClick={() => setSkipped(true)}>
          Show full text
        </button>
      )}
    </div>
  );
}
