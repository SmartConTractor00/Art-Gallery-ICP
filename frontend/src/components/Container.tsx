import type { ReactNode } from "react";
import corners from "./corners.module.css";
import styles from "./Container.module.css";

interface ContainerProps {
  tone: "light" | "dark";
  /** A black border, like the navbar. */
  framed?: boolean;
  /** Four corners on hover, like the boxes that are links. */
  cornered?: boolean;
  children: ReactNode;
}

export function Container({
  tone,
  framed,
  cornered,
  children,
}: ContainerProps) {
  const classes = [styles.container, styles[tone]];
  if (framed) classes.push(styles.framed);
  if (cornered) classes.push(styles.cornered, corners.corners);

  return <section className={classes.join(" ")}>{children}</section>;
}
