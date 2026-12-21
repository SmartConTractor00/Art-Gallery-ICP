import { matchPath } from "react-router";
import { findCollection } from "./content/collections.ts";
import {
  findExperiment,
  getExperimentNumber,
  getNeighbourExperiment,
} from "./content/experiments.ts";
import type { Experiment } from "./content/experiments.ts";
import {
  findPost,
  findPostPhoto,
  getNeighbourPostPhoto,
  getPhotoNumber,
  getPostSlug,
} from "./content/journal.ts";
import type { JournalPhoto, JournalPost } from "./content/journal.ts";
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
export const EXPERIMENT_ROUTE = "/experimental/:number";
export const JOURNAL_POST_ROUTE = "/journal/:slug";
export const JOURNAL_PHOTO_ROUTE = "/journal/:slug/:number";

/** "/collections/beginnings/42" */
export function getArtworkPath(collectionId: string, piece: Piece) {
  return `/collections/${collectionId}/${getPieceNumber(piece)}`;
}

export function getJourneyPhotoPath(file: string) {
  return `/about/${file}`;
}

/** "/experimental/12" */
export function getExperimentPath(post: Experiment) {
  return `/experimental/${getExperimentNumber(post)}`;
}

/** "/journal/first-steps" */
export function getJournalPostPath(post: JournalPost) {
  return `/journal/${getPostSlug(post)}`;
}

/** "/journal/first-steps/3" */
export function getJournalPhotoPath(post: JournalPost, photo: JournalPhoto) {
  return `${getJournalPostPath(post)}/${getPhotoNumber(photo)}`;
}

/** The post that a path belongs to, and the photo when it shows one. */
function findJournalPath(pathname: string) {
  const photoMatch = matchPath(JOURNAL_PHOTO_ROUTE, pathname);
  const slug =
    photoMatch?.params.slug ?? matchPath(JOURNAL_POST_ROUTE, pathname)?.params.slug;
  const post = findPost(slug ?? "");
  if (!post) return;
  const number = photoMatch?.params.number;
  if (number === undefined) return { post };
  return findPostPhoto(post, number) ? { post, number } : undefined;
}

function getExperimentPathNumber(pathname: string) {
  const number = matchPath(EXPERIMENT_ROUTE, pathname)?.params.number;
  return number && findExperiment(number) ? number : undefined;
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
  if (getExperimentPathNumber(pathname)) return "/experimental";
  const journal = findJournalPath(pathname);
  if (journal) {
    return journal.number ? getJournalPostPath(journal.post) : "/journal";
  }
  const collection = findCollectionByPath(pathname);
  if (!collection) return;
  return matchPath(ARTWORK_ROUTE, pathname)
    ? `/collections/${collection.id}`
    : "/collections";
}

/**
 * Pages of the same place change into each other instead of sliding: a
 * collection with its artworks, About with its photos, Experimental with its
 * posts, and a journal post with its photos.
 */
export function getPlace(pathname: string) {
  if (pathname === "/about" || getJourneyFile(pathname)) return "about";
  if (pathname === "/experimental" || getExperimentPathNumber(pathname)) {
    return "experimental";
  }
  const journal = findJournalPath(pathname);
  if (journal) return `journal/${getPostSlug(journal.post)}`;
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
    getExperimentPathNumber(pathname) !== undefined ||
    findJournalPath(pathname)?.number !== undefined ||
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
  const number = getExperimentPathNumber(pathname);
  if (number) {
    const post = getNeighbourExperiment(number, step);
    return post && getExperimentPath(post);
  }
  const journal = findJournalPath(pathname);
  if (journal?.number) {
    const photo = getNeighbourPostPhoto(journal.post, journal.number, step);
    return photo && getJournalPhotoPath(journal.post, photo);
  }
  const collection = findCollectionByPath(pathname);
  const piece = getNeighbourArtwork(pathname, step);
  return collection && piece && getArtworkPath(collection.id, piece);
}
