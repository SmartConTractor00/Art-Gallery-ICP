import { Link, useParams } from "react-router";
import { Artwork } from "../components/Artwork.tsx";
import { findCollection } from "../content/collections.ts";
import { getArtworkPhoto, usePieces } from "../content/manifest.ts";
import type { Collection } from "../content/types.ts";
import { formatDate } from "../formatDate.ts";
import { getArtworkPath } from "../paths.ts";
import { fromParent } from "../useGoBack.ts";
import { NotFound } from "./NotFound.tsx";
import styles from "./CollectionPage.module.css";

export function CollectionPage() {
  const { id } = useParams();
  const collection = findCollection(id);
  return collection ? <Exhibition collection={collection} /> : <NotFound />;
}

function Exhibition({ collection }: { collection: Collection }) {
  const { id, title, releaseDate, shownPieces } = collection;
  const { pieces, hasFailed } = usePieces(collection);
  // Placeholders keep the page's height the same while the manifest loads.
  const artworks = pieces ?? [...Array<undefined>(shownPieces)];

  return (
    <main className={styles.page}>
      <title>{`${title} | gundars.xyz`}</title>
      <header className={styles.header}>
        <h1>{title}</h1>
        <p>
          <time dateTime={releaseDate}>{formatDate(releaseDate)}</time>
        </p>
      </header>
      {hasFailed ? (
        <p>The artworks could not be loaded. Please try again later.</p>
      ) : (
        <ul className={styles.artworks}>
          {artworks.map((piece, index) => (
            <li key={index}>
              {piece ? (
                <Link to={getArtworkPath(id, piece.id)} state={fromParent}>
                  <Artwork image={getArtworkPhoto(piece)} />
                </Link>
              ) : (
                <Artwork />
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
