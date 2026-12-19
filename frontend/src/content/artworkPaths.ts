import { matchPath } from "react-router";
import { findCollection } from "./collections.ts";
import { getLoadedPieces } from "./manifest.ts";

export const ARTWORK_ROUTE = "/collections/:id/:pieceId";

export function getArtworkPath(collectionId: string, pieceId: string) {
  return `/collections/${collectionId}/${pieceId}`;
}

/** The collection that a path belongs to: its own page or one of its artworks. */
export function findCollectionByPath(pathname: string) {
  const match = matchPath("/collections/:id/*", pathname);
  return findCollection(match?.params.id);
}

export function isArtworkPath(pathname: string) {
  return matchPath(ARTWORK_ROUTE, pathname) !== null;
}

/** The artwork some steps after this one, if there is one. */
export function getNeighbourArtwork(pathname: string, step: number) {
  const pieceId = matchPath(ARTWORK_ROUTE, pathname)?.params.pieceId;
  const collection = findCollectionByPath(pathname);
  const pieces = collection && getLoadedPieces(collection);
  const index = pieces?.findIndex(({ id }) => id === pieceId) ?? -1;
  return index === -1 ? undefined : pieces?.[index + step];
}
