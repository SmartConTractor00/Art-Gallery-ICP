import { Link } from "react-router";
import { sitePages } from "../pages.ts";
import { BrandIcon } from "./BrandIcon.tsx";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <p className={styles.section}>gundars.xyz</p>
      <nav className={styles.section} aria-label="Explore">
        <h2 className={styles.heading}>Explore</h2>
        <ul className={styles.pages}>
          {sitePages.map(({ path, label }) => (
            <li key={path}>
              <Link to={path}>{label}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className={styles.section}>
        <h2 className={styles.heading}>Connect</h2>
        <ul className={styles.contacts}>
          <li>
            <a
              href="mailto:gundars.xyz@proton.me"
              aria-label="Email: gundars.xyz@proton.me"
            >
              <BrandIcon brand="protonMail" />
              gundars.xyz@proton.me
            </a>
          </li>
          <li>
            <a
              href="https://www.instagram.com/gundarspl/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram: gundarspl"
            >
              <BrandIcon brand="instagram" />
              gundarspl
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
