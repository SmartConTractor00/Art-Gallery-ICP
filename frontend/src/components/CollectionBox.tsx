import { Link } from "react-router";
import type { Collection } from "../content/types.ts";
import { formatDate } from "../formatDate.ts";
import { fromParent } from "../useGoBack.ts";
import { Arrow } from "./Arrow.tsx";
import { ImageFrame } from "./ImageFrame.tsx";
import styles from "./CollectionBox.module.css";

/** A collection on the overview. The whole box opens the collection. */
export function CollectionBox({ collection }: { collection: Collection }) {
  const { id, title, releaseDate, cover } = collection;

  return (
    <section className={styles.box}>
      <div className={styles.cover}>
        <ImageFrame image={cover} />
      </div>
      <div className={styles.caption}>
        <div>
          <h2>
            <Link
              to={`/collections/${id}`}
              state={fromParent}
              className={styles.link}
            >
              {title}
            </Link>
          </h2>
          <p>
            <time dateTime={releaseDate}>{formatDate(releaseDate)}</time>
          </p>
        </div>
        <Arrow direction="right" />
      </div>
    </section>
  );
}
