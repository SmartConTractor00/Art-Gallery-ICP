import type { Entry } from "../content/types.ts";
import { Container } from "./Container.tsx";
import { ImageFrame } from "./ImageFrame.tsx";
import styles from "./PhotoEntry.module.css";

/** A dark container with a photograph above its text. */
export function PhotoEntry({ entry }: { entry: Entry }) {
  return (
    <Container tone="dark">
      <div className={styles.photo}>
        <ImageFrame image={entry.image} />
      </div>
      <h2>{entry.title}</h2>
      <p>{entry.text}</p>
    </Container>
  );
}
