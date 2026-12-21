import { matchPath } from "react-router";
import { findCollection } from "./content/collections.ts";
import { findJourneyImage, getNeighbourJourneyImage } from "./content/journey.ts";
import { getLoadedPieces } from "./content/manifest.ts";

// Pages below the main pages: collections, their artworks and the photos on
// About.
export const ARTWORK_ROUTE = "/collections/:id/:pieceId";
export const JOURNEY_PHOTO_ROUTE = "/about/:file";

export function getArtworkPath(collectionId: string, pieceId: string) {
  return `/collections/${collectionId}/${pieceId}`;
}

export function getJourneyPhotoPath(file: string) {
  return `/about/${file}`;
}

/** The collection that a path belongs to: its own page or one of its artworks. */
export function findCollectionByPath(pathname: string) {
  const match = matchPath("/collections/:id/*", pathname);
  return findCollection(match?.params.id);
}

function getJourneyFile(pathname: string) {
  const file = matchPath(JOURNEY_PHOTO_ROUTE, pathname)?.params.file;
  return file && findJourneyImage(file) ? file : undefined;
}

/** The page that Back leads to, for pages below a main page. */
export function getParentPath(pathname: string) {
  if (getJourneyFile(pathname)) return "/about";
  const collection = findCollectionByPath(pathname);
  if (!collection) return;
  return matchPath(ARTWORK_ROUTE, pathname)
    ? `/collections/${collection.id}`
    : "/collections";
}

/**
 * Pages of the same place change into each other instead of sliding: a
 * collection with its artworks, and About with its photos.
 */
export function getPlace(pathname: string) {
  if (pathname === "/about" || getJourneyFile(pathname)) return "about";
  return findCollectionByPath(pathname)?.id;
}

/** The artwork some steps after this one, if there is one. */
export function getNeighbourArtwork(pathname: string, step: number) {
  const pieceId = matchPath(ARTWORK_ROUTE, pathname)?.params.pieceId;
  const collection = findCollectionByPath(pathname);
  const pieces = collection && getLoadedPieces(collection);
  const index = pieces?.findIndex(({ id }) => id === pieceId) ?? -1;
  return index === -1 ? undefined : pieces?.[index + step];
}

/** Whether the page shows one image, with others before and after it. */
export function isViewerPath(pathname: string) {
  return (
    getJourneyFile(pathname) !== undefined ||
    matchPath(ARTWORK_ROUTE, pathname) !== null
  );
}

/** The image page before (-1) or after (1) this one. */
export function getNeighbourViewerPath(pathname: string, step: 1 | -1) {
  const file = getJourneyFile(pathname);
  if (file) {
    const image = getNeighbourJourneyImage(file, step);
    return image && getJourneyPhotoPath(image.file);
  }
  const collection = findCollectionByPath(pathname);
  const piece = getNeighbourArtwork(pathname, step);
  return collection && piece && getArtworkPath(collection.id, piece.id);
}
