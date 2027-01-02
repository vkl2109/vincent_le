import { AccountButton } from './Account';
import { contact, socials } from '../data/content';
import { Icon } from './Icon';
import styles from './Footer.module.css';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.contact}>
          <p className={styles.lead}>Have a project in mind?</p>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
          <a href={contact.phoneHref}>{contact.phoneDisplay}</a>
          <AccountButton />
          <a href="https://auth.vincentkle.com/account" rel="noopener noreferrer" target="_blank">
            Manage account
          </a>
        </div>
        <ul className={styles.socials}>
          {socials.map((s) => (
            <li key={s.label}>
              <a
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={`${s.label} (opens in a new tab)`}
              >
                <Icon name={s.icon} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
