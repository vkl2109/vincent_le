import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import logo from '../assets/logo.webp'
import styles from './Header.module.css'

const links = [
  { to: '/about', label: 'About' },
  { to: '/portfolio', label: 'Work' },
  { to: '/#resume', label: 'Résumé' },
] as const

export function Header() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  // Close the mobile menu whenever the route changes.
  const [lastPath, setLastPath] = useState(pathname)
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setOpen(false)
  }

  return (
    <header className={styles.header}>
      <Link to="/" className={styles.brand} aria-label="Vincent Le, home">
        <img src={logo} alt="" width={40} height={40} />
        <span className={styles.wordmark}>Vincent Le</span>
      </Link>

      <button
        type="button"
        className={styles.menuButton}
        aria-expanded={open}
        aria-controls="site-nav"
        onClick={() => setOpen((o) => !o)}
      >
        {open ? 'Close' : 'Menu'}
      </button>

      <nav id="site-nav" className={styles.nav} data-open={open} aria-label="Main">
        <ul>
          {links.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                className={({ isActive }) => (isActive && !l.to.includes('#') ? styles.active : undefined)}
                onClick={() => setOpen(false)}
              >
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
