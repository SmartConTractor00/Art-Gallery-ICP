import type { ReactNode } from "react";
import type { EntryImage } from "../content/types.ts";
import { ImageFrame } from "./ImageFrame.tsx";
import styles from "./Container.module.css";

interface ContainerProps {
  tone: "light" | "dark";
  /** Sharp corners and a black border, like the navbar. */
  framed?: boolean;
  children: ReactNode;
}

export function Container({ tone, framed, children }: ContainerProps) {
  const classes = [styles.container, styles[tone]];
  if (framed) classes.push(styles.framed);

  return <section className={classes.join(" ")}>{children}</section>;
}

interface ImageContainerProps {
  image?: EntryImage;
  children: ReactNode;
}

/** A container with a desaturated image as its background. */
export function ImageContainer({ image, children }: ImageContainerProps) {
  return (
    <section className={`${styles.container} ${styles.image}`}>
      <div className={styles.backdrop}>
        <ImageFrame image={image} />
      </div>
      <div className={styles.caption}>{children}</div>
    </section>
  );
}
