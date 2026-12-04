import type { MouseEvent } from 'react';
import { DayDial } from './DayDial.tsx';
import styles from './Nav.module.css';

const LINKS = [
  { href: '#ars-amatoria', label: 'I · Ars' },
  { href: '#apollo-daphne', label: 'II · Daphne' },
  { href: '#pyramus-thisbe', label: 'III · Thisbe' },
  { href: '#bibliotheca', label: 'Bibliotheca' },
  { href: '#creative', label: 'Creative' },
  { href: '#fontes', label: 'Fontes' },
] as const;

function closeMenu(event: MouseEvent<HTMLAnchorElement>) {
  event.currentTarget.closest<HTMLElement>('[popover]')?.hidePopover();
}

export function Nav() {
  return (
    <nav className={styles.nav} aria-label="Exhibition" data-nav="" data-tone="day">
      <a className={styles.brand} href="#top">
        OVIDIUS
      </a>
      <DayDial />
      <ul className={styles.links}>
        {LINKS.map((link) => (
          <li key={link.href}>
            <a href={link.href}>{link.label}</a>
          </li>
        ))}
      </ul>
      <button type="button" className={styles.menuButton} popoverTarget="nav-menu">
        Menu
      </button>
      <ul id="nav-menu" popover="auto" className={styles.menu} aria-label="Exhibition sections">
        {LINKS.map((link) => (
          <li key={link.href}>
            <a href={link.href} onClick={closeMenu}>
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
