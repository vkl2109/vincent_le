import { AccountButton } from './Account';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from '@tanstack/react-router';
import logo from '../assets/logo.webp';
import styles from './Header.module.css';

function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className={styles.nav} aria-label="Main">
      <ul>
        <li>
          <Link to="/" hash="resume" onClick={onNavigate}>
            Résumé
          </Link>
        </li>
        <li>
          <Link to="/portfolio" className={styles.navLink} onClick={onNavigate}>
            Projects
          </Link>
        </li>
        <li>
          <Link to="/about" className={styles.navLink} onClick={onNavigate}>
            About
          </Link>
        </li>
      </ul>
    </nav>
  );
}

export function Header() {
  const drawer = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  function closeMenu() {
    drawer.current?.close();
  }

  useEffect(() => {
    drawer.current?.close();
  }, [location]);

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 40em)');
    function handleResize() {
      if (!mobile.matches) drawer.current?.close();
    }
    mobile.addEventListener('change', handleResize);
    return () => mobile.removeEventListener('change', handleResize);
  }, []);

  return (
    <header className={styles.header}>
      <Link to="/" className={styles.brand} aria-label="Vincent Le, home">
        <img src={logo} alt="" width={40} height={40} />
        <span className={styles.wordmark}>Vincent Le</span>
      </Link>

      <div className={styles.desktopNav}>
        <Navigation />
      </div>

      <button
        type="button"
        className={styles.menuButton}
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => {
          drawer.current?.showModal();
          setOpen(true);
        }}
      >
        <span className={styles.hamburger} aria-hidden="true" />
      </button>

      <dialog
        id="site-menu"
        ref={drawer}
        className={styles.drawer}
        aria-label="Site menu"
        onClose={() => setOpen(false)}
      >
        <div className={styles.drawerHeader}>
          <span className={styles.wordmark}>Menu</span>
          <button
            type="button"
            className={styles.closeButton}
            aria-label="Close menu"
            onClick={closeMenu}
          >
            <span className={styles.closeIcon} aria-hidden="true" />
          </button>
        </div>
        <Navigation onNavigate={closeMenu} />
        <AccountButton beforeAction={closeMenu} />
      </dialog>
    </header>
  );
}
