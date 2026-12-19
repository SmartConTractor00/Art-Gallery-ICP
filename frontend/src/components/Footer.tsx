import { Link } from "react-router";
import { sitePages } from "../pages.ts";
import { BrandIcon } from "./BrandIcon.tsx";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.section}>
        <p className={styles.heading}>© 2027 Gundars</p>
      </div>
      <nav className={styles.section} aria-label="Explore">
        <h2 className={styles.heading}>Explore</h2>
        <ul className={styles.pages}>
          {sitePages.map(({ path, label }) => (
            <li key={path}>
              <Link to={path} className={styles.link}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className={styles.section}>
        <h2 className={styles.heading}>Connect</h2>
        <ul className={styles.contacts}>
          <li>
            <a
              className={styles.link}
              href="mailto:gundars.xyz@proton.me"
              aria-label="Email: gundars.xyz@proton.me"
            >
              <BrandIcon brand="protonMail" />
              gundars.xyz@proton.me
            </a>
          </li>
          <li>
            <a
              className={styles.link}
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
