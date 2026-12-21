import { Link } from "react-router";
import { Arrow } from "../components/Arrow.tsx";
import { Artwork } from "../components/Artwork.tsx";
import { Container } from "../components/Container.tsx";
import { PageLayout } from "../components/PageLayout.tsx";
import {
  chapters,
  findPiece,
  getJourneyPhoto,
  JOURNEY_MANIFEST,
} from "../content/journey.ts";
import type { Chapter, JourneyImage } from "../content/journey.ts";
import type { Piece } from "../content/manifest.ts";
import { useManifest } from "../content/manifest.ts";
import { getJourneyPhotoPath } from "../paths.ts";
import { fromParent } from "../useGoBack.ts";
import styles from "./About.module.css";

export function About() {
  // Without the journey manifest, every photo shows as a placeholder.
  const { pieces } = useManifest(JOURNEY_MANIFEST);

  return (
    <PageLayout title="About">
      <Container tone="light" framed>
        <h1>About</h1>
        {/* A first draft, to be rewritten by the artist. */}
        <p className={styles.intro}>
          I have been making some kind of art all my life: drawing, painting,
          playing guitar, cutting my friends' hair, painting shoes. The
          abstract faces came slowly, and much later. This is the way there.
        </p>
      </Container>
      {chapters.map((chapter) => (
        <ChapterBox key={chapter.id} chapter={chapter} pieces={pieces} />
      ))}
    </PageLayout>
  );
}

interface ChapterBoxProps {
  chapter: Chapter;
  pieces?: Piece[];
}

function ChapterBox({ chapter, pieces }: ChapterBoxProps) {
  const { id, period, title, caption, feature, images, link } = chapter;

  return (
    <div className={styles.chapter}>
      <Container tone="light" framed>
        <h2>
          {period} — {title}
        </h2>
        {feature && (
          <Photo image={feature} pieces={pieces} size="preview" />
        )}
        <ul className={styles.grid}>
          {images.map((image) => (
            <li key={image.file}>
              <Photo image={image} pieces={pieces} size="thumb" />
            </li>
          ))}
        </ul>
        {caption ? (
          <p>{caption}</p>
        ) : (
          <p className={styles.missing}>[caption — chapter {id}]</p>
        )}
        {link && (
          <p>
            <Link to={link.to} className={styles.link}>
              <Arrow direction="right" />
              {link.label}
            </Link>
          </p>
        )}
      </Container>
    </div>
  );
}

interface PhotoProps {
  image: JourneyImage;
  pieces?: Piece[];
  /** Grids show squares, the large photo keeps its own shape. */
  size: "thumb" | "preview";
}

/** A journey photo that opens large, or a grey square while it is missing. */
function Photo({ image, pieces, size }: PhotoProps) {
  const photo = getJourneyPhoto(findPiece(pieces, image.file), image, size);
  if (!photo) {
    return <div className={styles.placeholder}>{image.file}</div>;
  }

  const shown = size === "thumb" ? { ...photo, width: 1, height: 1 } : photo;
  return (
    <Link
      to={getJourneyPhotoPath(image.file)}
      state={fromParent}
      aria-label={image.alt || `Photo ${image.file}`}
      className={styles.photo}
    >
      <Artwork
        image={shown}
        sizes="(min-width: 72rem) 34rem, (min-width: 48rem) 46vw, 42vw"
      />
    </Link>
  );
}
