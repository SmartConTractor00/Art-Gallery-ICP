import type { ReactNode } from "react";
import styles from "./PageLayout.module.css";

interface PageLayoutProps {
  title: string;
  /** Uses 80% of the window instead of the normal column. */
  wide?: boolean;
  children: ReactNode;
}

export function PageLayout({ title, wide, children }: PageLayoutProps) {
  return (
    <main className={wide ? styles.wide : styles.page}>
      <title>{`${title} | gundars.xyz`}</title>
      {children}
    </main>
  );
}

export function Grid({ children }: { children: ReactNode }) {
  return <div className={styles.grid}>{children}</div>;
}
