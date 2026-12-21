import { matchPath } from "react-router";
import { findCollection } from "./content/collections.ts";
import { findJourneyImage, getNeighbourJourneyImage } from "./content/journey.ts";
import {
  findPieceByNumber,
  getLoadedPieces,
  getPieceNumber,
} from "./content/manifest.ts";
import type { Piece } from "./content/manifest.ts";

// Pages below the main pages: collections, their artworks and the photos on
// About. Artwork addresses are permanent: each token's metadata links to one.
export const ARTWORK_ROUTE = "/collections/:id/:number";
export const JOURNEY_PHOTO_ROUTE = "/about/:file";

/** "/collections/beginnings/42" */
export function getArtworkPath(collectionId: string, piece: Piece) {
  return `/collections/${collectionId}/${getPieceNumber(piece)}`;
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
  const number = matchPath(ARTWORK_ROUTE, pathname)?.params.number ?? "";
  const collection = findCollectionByPath(pathname);
  const pieces = collection && getLoadedPieces(collection);
  const piece = findPieceByNumber(pieces, number);
  const index = piece ? (pieces?.indexOf(piece) ?? -1) : -1;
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
  return collection && piece && getArtworkPath(collection.id, piece);
}
