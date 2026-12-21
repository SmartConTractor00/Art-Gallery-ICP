import { Link, useParams } from "react-router";
import { Artwork } from "../components/Artwork.tsx";
import {
  findPost,
  getPhotoNumber,
  getPostManifest,
  getPostPhoto,
} from "../content/journal.ts";
import type { JournalPhoto, JournalPost } from "../content/journal.ts";
import type { Piece } from "../content/manifest.ts";
import { useManifest } from "../content/manifest.ts";
import { formatDate } from "../formatDate.ts";
import { getJournalPhotoPath } from "../paths.ts";
import { fromParent } from "../useGoBack.ts";
import { NotFound } from "./NotFound.tsx";
import styles from "./JournalPostPage.module.css";

export function JournalPostPage() {
  const { slug = "" } = useParams();
  const post = findPost(slug);
  return post ? <Post post={post} /> : <NotFound />;
}

/** A post: its title, date and text, then its photos edge to edge. */
function Post({ post }: { post: JournalPost }) {
  const { title, date, text, photos } = post;
  // Without the manifest, every photo shows as a placeholder.
  const { pieces } = useManifest(getPostManifest(post));
  const isDate = /^\d{4}-\d{2}-\d{2}$/.test(date);

  return (
    <main className={styles.page}>
      <title>{`${title} | gundars.xyz`}</title>
      <header className={styles.header}>
        <h1>{title}</h1>
        <p>{isDate ? <time dateTime={date}>{formatDate(date)}</time> : date}</p>
      </header>
      <div className={styles.text}>
        {text.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <ul className={styles.photos}>
        {photos.map((photo) => (
          <li key={photo.file}>
            <Photo post={post} pieces={pieces} photo={photo} />
          </li>
        ))}
      </ul>
    </main>
  );
}

interface PhotoProps {
  post: JournalPost;
  pieces?: Piece[];
  photo: JournalPhoto;
}

/** A square of the grid that opens the photo large. */
function Photo({ post, pieces, photo }: PhotoProps) {
  const shown = getPostPhoto(post, pieces, photo, "thumb");
  if (!shown) return <div className={styles.placeholder}>{photo.file}</div>;

  return (
    <Link
      to={getJournalPhotoPath(post, photo)}
      state={fromParent}
      aria-label={photo.alt || `Photo ${getPhotoNumber(photo)}`}
      className={styles.photo}
    >
      {/* Every photo fills a square, whatever its own shape. */}
      <Artwork
        image={{ ...shown, width: 1, height: 1 }}
        sizes="(min-width: 48rem) 30vw, 33vw"
        flat
      />
    </Link>
  );
}
