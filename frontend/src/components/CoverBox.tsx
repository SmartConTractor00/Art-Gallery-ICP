import { Link } from "react-router";
import type { EntryImage } from "../content/types.ts";
import { formatDate } from "../formatDate.ts";
import { fromParent } from "../useGoBack.ts";
import { Arrow } from "./Arrow.tsx";
import { ImageFrame } from "./ImageFrame.tsx";
import styles from "./CoverBox.module.css";

interface CoverBoxProps {
  title: string;
  /** "2027-01-20", or a placeholder in square brackets. */
  date: string;
  cover?: EntryImage;
  /** The page the whole box opens. Without it, the box is not a link. */
  to?: string;
  /** The cover is blurred until the pointer comes over the box. */
  blurred?: boolean;
}

/**
 * A wide box with a picture: a collection on Collections, a post on Journal.
 * The title and date stand on a dark bar at the bottom.
 */
export function CoverBox({ title, date, cover, to, blurred }: CoverBoxProps) {
  const isDate = /^\d{4}-\d{2}-\d{2}$/.test(date);
  const coverClass = blurred ? `${styles.cover} ${styles.blurred}` : styles.cover;

  return (
    <section className={styles.box}>
      <div className={coverClass}>
        <ImageFrame image={cover} />
      </div>
      <div className={styles.caption}>
        <div>
          <h2>
            {to ? (
              <Link to={to} state={fromParent} className={styles.link}>
                {title}
              </Link>
            ) : (
              title
            )}
          </h2>
          <p>
            {isDate ? <time dateTime={date}>{formatDate(date)}</time> : date}
          </p>
        </div>
        {to && <Arrow direction="right" />}
      </div>
    </section>
  );
}
