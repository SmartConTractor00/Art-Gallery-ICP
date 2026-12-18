import { NavLink } from "react-router";
import { sitePages } from "../pages.ts";
import styles from "./Navbar.module.css";

export function Navbar() {
  return (
    <nav className={styles.navbar} aria-label="Main">
      {sitePages.map(({ path, label }) => (
        <NavLink key={path} to={path} end className={styles.button}>
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
