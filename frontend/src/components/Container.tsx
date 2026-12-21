import type { ReactNode } from "react";
import styles from "./Container.module.css";

interface ContainerProps {
  tone: "light" | "dark";
  /** A black border, like the navbar. */
  framed?: boolean;
  children: ReactNode;
}

export function Container({ tone, framed, children }: ContainerProps) {
  const classes = [styles.container, styles[tone]];
  if (framed) classes.push(styles.framed);

  return <section className={classes.join(" ")}>{children}</section>;
}
