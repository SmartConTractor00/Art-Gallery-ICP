import type { ReactNode } from "react";
import styles from "./PageLayout.module.css";

interface PageLayoutProps {
  title: string;
  /** Uses 80% of the window instead of the normal column. */
  wide?: boolean;
  /** Starts as close below the navbar as the boxes are to each other. */
  snug?: boolean;
  children: ReactNode;
}

export function PageLayout({ title, wide, snug, children }: PageLayoutProps) {
  const classes = [wide ? styles.wide : styles.page];
  if (snug) classes.push(styles.snug);
  return (
    <main className={classes.join(" ")}>
      <title>{`${title} | gundars.xyz`}</title>
      {children}
    </main>
  );
}

export function Grid({ children }: { children: ReactNode }) {
  return <div className={styles.grid}>{children}</div>;
}
