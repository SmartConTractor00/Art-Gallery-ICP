import data from "./journal.json";
import {
  findPieceByFile,
  getFileNumber,
  getLoadedManifest,
  getPhoto,
  getUrl,
} from "./manifest.ts";
import type { Piece } from "./manifest.ts";
import type { EntryImage } from "./types.ts";

// The posts on Journal, newest first. Their texts and the order of their photos
// live in journal.json; each post's photos sit in their own folder with a
// manifest: public/data/journal/<address>/.

export interface JournalPhoto {
  /** The file's name without extension, as in the post's manifest: "3". */
  file: string;
  /** A short description for people who cannot see the photo. */
  alt: string;
  /** Shown only beside the large photo. */
  caption: string | null;
}

export interface JournalPost {
  title: string;
  /** "2027-01-20", or a placeholder in square brackets. */
  date: string;
  /** Paragraphs. */
  text: string[];
  /** The photo on the box on Journal. Without it, the first photo. */
  cover: string | null;
  photos: JournalPhoto[];
}

export const journalPosts: JournalPost[] = data.posts;

/** The post's address, from its title: "First steps" is "first-steps". */
export function getPostSlug({ title }: JournalPost) {
  return title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function findPost(slug: string) {
  return journalPosts.find((post) => getPostSlug(post) === slug);
}

/** The name of the post's manifest, which is also its folder. */
export function getPostManifest(post: JournalPost) {
  return `journal/${getPostSlug(post)}`;
}

/** The photo's number in its address: "3". */
export function getPhotoNumber(photo: JournalPhoto) {
  return getFileNumber(photo.file);
}

export function findPostPhoto(post: JournalPost, number: string) {
  return post.photos.find((photo) => getPhotoNumber(photo) === number);
}

/** A photo of a post as it is shown, or undefined while it has no file. */
export function getPostPhoto(
  post: JournalPost,
  pieces: Piece[] | undefined,
  photo: JournalPhoto,
  size: "thumb" | "preview"
) {
  const piece = findPieceByFile(pieces, photo.file);
  const name = `journal-${getPostSlug(post)}-${photo.file}`;
  return getPhoto(piece, getPostManifest(post), size, photo.alt, name);
}

/** The picture on the post's box: its cover, or else its first photo. */
export function getPostCover(
  post: JournalPost,
  pieces: Piece[] | undefined
): EntryImage | undefined {
  const file = post.cover ?? post.photos[0]?.file;
  const photo = post.photos.find((item) => item.file === file);
  const piece = file === undefined ? undefined : findPieceByFile(pieces, file);
  const src = getUrl(piece?.variants.preview, getPostManifest(post));
  return src ? { src, alt: photo?.alt ?? "", sizes: "80vw" } : undefined;
}

/** The photo some steps away in the same post, among those shown. */
export function getNeighbourPostPhoto(
  post: JournalPost,
  number: string,
  step: number
) {
  const pieces = getLoadedManifest(getPostManifest(post));
  if (!pieces) return;
  const shown = post.photos.filter((photo) =>
    getPostPhoto(post, pieces, photo, "preview")
  );
  const index = shown.findIndex((photo) => getPhotoNumber(photo) === number);
  return index === -1 ? undefined : shown[index + step];
}
