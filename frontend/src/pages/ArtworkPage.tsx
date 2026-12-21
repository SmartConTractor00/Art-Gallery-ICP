import { useLocation, useParams } from "react-router";
import { ImageViewer } from "../components/ImageViewer.tsx";
import { findCollection } from "../content/collections.ts";
import {
  findPieceByNumber,
  getArtworkImage,
  getArtworkPhoto,
  usePieces,
} from "../content/manifest.ts";
import type { Piece } from "../content/manifest.ts";
import type { Collection } from "../content/types.ts";
import { formatDate } from "../formatDate.ts";
import { getArtworkPath, getNeighbourArtwork } from "../paths.ts";
import { NotFound } from "./NotFound.tsx";
import styles from "./ArtworkPage.module.css";

export function ArtworkPage() {
  const { id, number } = useParams();
  const collection = findCollection(id);
  return collection && number ? (
    <Artwork collection={collection} number={number} />
  ) : (
    <NotFound />
  );
}

interface ArtworkProps {
  collection: Collection;
  /** The piece's number in the address: "42". */
  number: string;
}

/** One artwork, with its information on the right. */
function Artwork({ collection, number }: ArtworkProps) {
  const { pieces, hasFailed } = usePieces(collection);
  const { pathname } = useLocation();
  const piece = findPieceByNumber(pieces, number);
  if (pieces && !piece) return <NotFound />;

  const toNeighbour = (neighbour?: Piece) =>
    neighbour && {
      path: getArtworkPath(collection.id, neighbour),
      label: neighbour.title,
      src: getArtworkImage(neighbour).src,
    };

  return (
    <ImageViewer
      title={piece?.title ?? collection.title}
      image={piece && getArtworkPhoto(piece)}
      hasFailed={hasFailed}
      parentPath={`/collections/${collection.id}`}
      previous={toNeighbour(getNeighbourArtwork(pathname, -1))}
      next={toNeighbour(getNeighbourArtwork(pathname, 1))}
    >
      {piece && <Information piece={piece} collection={collection} />}
    </ImageViewer>
  );
}

interface InformationProps {
  piece: Piece;
  collection: Collection;
}
function Information({ piece, collection }: InformationProps) {
  const { title, year, description, variants } = piece;
  const { src, cid } = getArtworkImage(piece);
  const { width, height } = variants.full ?? variants.preview;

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
