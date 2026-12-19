import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { Arrow } from "../components/Arrow.tsx";
import { Artwork } from "../components/Artwork.tsx";
import { getArtworkPath, getNeighbourArtwork } from "../content/artworkPaths.ts";
import { findCollection } from "../content/collections.ts";
import { getArtworkImage, usePieces } from "../content/manifest.ts";
import type { Piece } from "../content/manifest.ts";
import type { Collection } from "../content/types.ts";
import { formatDate } from "../formatDate.ts";
import { preloadImage } from "../loadedImages.ts";
import { useGoBack } from "../useGoBack.ts";
import { NotFound } from "./NotFound.tsx";
import styles from "./ArtworkPage.module.css";

export function ArtworkPage() {
  const { id, pieceId } = useParams();
  const collection = findCollection(id);
  return collection && pieceId ? (
    <Viewer collection={collection} pieceId={pieceId} />
  ) : (
    <NotFound />
  );
}

interface ViewerProps {
  collection: Collection;
  pieceId: string;
}

/** One artwork, large on white, with its information on the right. */
function Viewer({ collection, pieceId }: ViewerProps) {
  const { pieces, hasFailed } = usePieces(collection);
  const { pathname, state } = useLocation();
  const navigate = useNavigate();
  const goBack = useGoBack(`/collections/${collection.id}`);
  const pageRef = useRef<HTMLElement>(null);

  const piece = pieces?.find(({ id }) => id === pieceId);
  const previous = getNeighbourArtwork(pathname, -1);
  const next = getNeighbourArtwork(pathname, 1);

  useEffect(() => {
    if (previous) preloadImage(getArtworkImage(previous).src);
    if (next) preloadImage(getArtworkImage(next).src);
  }, [previous, next]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const hasModifier =
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
      // A page that slides out or in under a finger is inert.
      const isInert = pageRef.current?.closest("[inert]");
      if (hasModifier || event.repeat || isInert) return;

      if (event.key === "Escape") goBack();
      const target = { ArrowLeft: previous, ArrowRight: next }[event.key];
      if (target) {
        const path = getArtworkPath(collection.id, target.id);
        navigate(path, { replace: true, state });
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  if (pieces && !piece) return <NotFound />;

  const { width, height } = piece ? getArtworkImage(piece) : defaultSize;
  return (
    <main ref={pageRef} className={styles.page}>
      <title>{`${piece?.title ?? collection.title} | gundars.xyz`}</title>
      {hasFailed ? (
        <p>The artwork could not be loaded. Please try again later.</p>
      ) : (
        <div className={styles.content}>
          <div
            className={styles.artwork}
            style={{ "--ratio": width / height } as CSSProperties}
          >
            <Artwork key={piece?.id} piece={piece} />
          </div>
          {piece && <Information piece={piece} collection={collection} />}
        </div>
      )}
      {/* Replacing the history entry lets Back lead to the collection. */}
      <nav className={styles.arrows} aria-label="Artworks">
        {previous && (
          <Link
            to={getArtworkPath(collection.id, previous.id)}
            replace
            state={state}
            className={styles.previous}
            aria-label={`Previous: ${previous.title}`}
          >
            <Arrow direction="left" />
          </Link>
        )}
        {next && (
          <Link
            to={getArtworkPath(collection.id, next.id)}
            replace
            state={state}
            className={styles.next}
            aria-label={`Next: ${next.title}`}
          >
            <Arrow direction="right" />
          </Link>
        )}
      </nav>
    </main>
  );
}

const defaultSize = { width: 1, height: 1 };

interface InformationProps {
  piece: Piece;
  collection: Collection;
}

function Information({ piece, collection }: InformationProps) {
  const { title, year, description, variants } = piece;
  const { src, cid } = getArtworkImage(piece);
  const { width, height } = variants.full;

  return (
    <div className={styles.information}>
      <h1>{title}</h1>
      {description && <p>{description}</p>}
      <dl className={styles.details}>
        <dt>Collection</dt>
        <dd>{collection.title}</dd>
        {year && (
          <>
            <dt>Year</dt>
            <dd>{year}</dd>
          </>
        )}
        <dt>Release</dt>
        <dd>
          <time dateTime={collection.releaseDate}>
            {formatDate(collection.releaseDate)}
          </time>
        </dd>
        <dt>Size</dt>
        <dd>
          {width} × {height} px
        </dd>
        {src && cid && (
          <>
            <dt>IPFS</dt>
            <dd className={styles.cid}>
              <a href={src} target="_blank" rel="noreferrer">
                {cid}
              </a>
            </dd>
          </>
        )}
      </dl>
    </div>
  );
}
