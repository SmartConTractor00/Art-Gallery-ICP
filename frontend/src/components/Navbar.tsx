import { useEffect, useState } from "react";
import type { FocusEvent, KeyboardEvent, MouseEvent } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { findCollectionByPath, isArtworkPath } from "../content/artworkPaths.ts";
import { findPageIndex, sitePages } from "../pages.ts";
import { useGoBack } from "../useGoBack.ts";
import { Arrow } from "./Arrow.tsx";
import styles from "./Navbar.module.css";

// Keep equal to the phone layout in Navbar.module.css.
const PHONE_LAYOUT =
  "(max-width: 40rem) and (orientation: portrait) and (pointer: coarse)";

/**
 * The six pages in a row. On phones held upright, the same links become a menu
 * that slides in when the button is pressed. Inside a collection, everything
 * makes room for a single Back button.
 */
export function Navbar() {
  const { pathname } = useLocation();
  const collection = findCollectionByPath(pathname);
  const isInCollection = collection !== undefined;
  const parentPath =
    collection && isArtworkPath(pathname)
      ? `/collections/${collection.id}`
      : "/collections";
  const goBack = useGoBack(parentPath);
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  // Turning the phone replaces the menu with the row, so it must not stay open.
  useEffect(() => {
    const layout = window.matchMedia(PHONE_LAYOUT);
    const closeMenu = () => setIsOpen(false);
    layout.addEventListener("change", closeMenu);
    return () => layout.removeEventListener("change", closeMenu);
  }, []);

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") close();
  }

  function handleBlur(event: FocusEvent) {
    const next = event.relatedTarget;
    if (next && !event.currentTarget.contains(next)) close();
  }

  function handleBack(event: MouseEvent) {
    const isPlainClick = !(event.ctrlKey || event.metaKey || event.shiftKey);
    if (!isPlainClick) return;
    event.preventDefault();
    goBack();
  }

  return (
    <nav
      className={
        isInCollection ? `${styles.navbar} ${styles.inside}` : styles.navbar
      }
      aria-label="Main"
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
    >
      <div className={styles.bar} inert={isInCollection}>
        <span className={styles.pageName}>
          {sitePages[findPageIndex(pathname)]?.label}
        </span>
        <button
          type="button"
          className={styles.menuButton}
          aria-label="Menu"
          aria-expanded={isOpen}
          aria-controls="main-menu"
          onClick={() => setIsOpen(!isOpen)}
        >
          <span className={styles.line} />
          <span className={styles.line} />
          <span className={styles.line} />
        </button>
      </div>
      <div
        id="main-menu"
        inert={isInCollection}
        className={isOpen ? `${styles.links} ${styles.open}` : styles.links}
      >
        {sitePages.map(({ path, label }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={styles.button}
            onClick={close}
          >
            {label}
          </NavLink>
        ))}
      </div>
      <Link
        to={parentPath}
        className={styles.back}
        inert={!isInCollection}
        onClick={handleBack}
      >
        <Arrow direction="left" />
        Back
      </Link>
    </nav>
  );
}
