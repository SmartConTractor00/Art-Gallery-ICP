import { Link } from "react-router";
import { Arrow } from "../components/Arrow.tsx";
import { Artwork } from "../components/Artwork.tsx";
import { Container } from "../components/Container.tsx";
import { DriftingTitle } from "../components/DriftingTitle.tsx";
import { PageLayout } from "../components/PageLayout.tsx";
import {
  chapters,
  getChapterTitle,
  getJourneyPhoto,
  JOURNEY_MANIFEST,
} from "../content/journey.ts";
import type { Chapter, JourneyImage } from "../content/journey.ts";
import type { Piece } from "../content/manifest.ts";
import { findPieceByFile, useManifest } from "../content/manifest.ts";
import { getJourneyPhotoPath } from "../paths.ts";
import { fromParent } from "../useGoBack.ts";
import styles from "./About.module.css";

export function About() {
  // Without the journey manifest, every photo shows as a placeholder.
  const { pieces } = useManifest(JOURNEY_MANIFEST);

  return (
    <PageLayout title="About">
      <Container tone="light" framed>
        <DriftingTitle>About</DriftingTitle>
        <p className={styles.intro}>
          There is always more art to be made. I've made some kind of art
          since I was a child: drawing, painting, playing music, giving
          haircuts, customizing shoes. But it all fell into place when it
          became abstract. This is the way there.
        </p>
      </Container>
      {chapters.map((chapter, index) => (
        <ChapterBox
          key={chapter.id}
          chapter={chapter}
          pieces={pieces}
          textSide={index % 2 === 0 ? "left" : "right"}
        />
      ))}
    </PageLayout>
  );
}

interface ChapterBoxProps {
  chapter: Chapter;
  pieces?: Piece[];
  /** The text stands beside the photos, on alternating sides. */
  textSide: "left" | "right";
}

/** One chapter, small enough to be seen whole on one screen. */
function ChapterBox({ chapter, pieces, textSide }: ChapterBoxProps) {
  const { id, caption, feature, images, link } = chapter;
  const layout = `${styles[textSide]} ${feature ? styles.withFeature : ""}`;

  return (
    <div className={styles.chapter}>
      <Container tone="light" framed>
        <div className={`${styles.layout} ${layout}`}>
          <h2 className={styles.heading}>
            {getChapterTitle(chapter)}
          </h2>
          <div className={styles.images}>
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
          </div>
          <div className={styles.text}>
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
          </div>
        </div>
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

/** A journey photo that opens large, or a gray square while it is missing. */
function Photo({ image, pieces, size }: PhotoProps) {
  const photo = getJourneyPhoto(findPieceByFile(pieces, image.file), image, size);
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
        sizes="(min-width: 48rem) 20rem, 42vw"
      />
    </Link>
  );
}
