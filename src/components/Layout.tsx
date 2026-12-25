import { AccountProvider } from './Account'
import { Outlet, ScrollRestoration } from 'react-router'
import { Header } from './Header'
import { Footer } from './Footer'
import styles from './Layout.module.css'

export function Layout() {
  return (
    <AccountProvider>
      <div className={styles.shell}>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main" className={styles.main}>
          <Outlet />
        </main>
        <Footer />
        <ScrollRestoration />
      </div>
    </AccountProvider>
  )
}
