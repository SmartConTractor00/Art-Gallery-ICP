import data from "./journey.json";
import { getLoadedManifest, getUrl } from "./manifest.ts";
import type { Piece } from "./manifest.ts";
import type { ShownImage } from "./types.ts";

// The chapters of the journey on About. The texts and the order of the photos
// live in journey.json; the photos themselves come from the journey manifest.
export const JOURNEY_MANIFEST = "journey";

export interface JourneyImage {
  /** The photo's name without extension, as in the manifest: "J1-1". */
  file: string;
  /** A short description for people who cannot see the photo. */
  alt: string;
}

export interface Chapter {
  id: number;
  period: string;
  title: string;
  /** Null until the artist writes it. */
  caption: string | null;
  /** One large photo above the others. */
  feature?: JourneyImage;
  images: JourneyImage[];
  link?: { label: string; to: string };
}

export const chapters: Chapter[] = data.chapters;

/** The chapter's heading: "2020-2022: Shoes". */
export function getChapterTitle({ period, title }: Chapter) {
  return `${period}: ${title}`;
}

/** All photos of a chapter in their order, the large one first. */
export function getChapterImages(chapter: Chapter) {
  return chapter.feature ? [chapter.feature, ...chapter.images] : chapter.images;
}

export function findJourneyImage(file: string) {
  for (const chapter of chapters) {
    const image = getChapterImages(chapter).find((item) => item.file === file);
    if (image) return { chapter, image };
  }
}

export function findPiece(pieces: Piece[] | undefined, file: string) {
  return pieces?.find((piece) => piece.file === file);
}

/** A journey photo as it is shown, or undefined while there is no file. */
export function getJourneyPhoto(
  piece: Piece | undefined,
  image: JourneyImage,
  size: "thumb" | "preview"
): ShownImage | undefined {
  const { preview, thumb } = piece?.variants ?? {};
  const url = (variant: typeof preview) => getUrl(variant, JOURNEY_MANIFEST);
  if (!url(preview) || !preview) return;
  const small = url(thumb) && thumb ? thumb : preview;
  const variant = size === "thumb" ? small : preview;
  return {
    src: url(variant),
    // Wide windows get the larger version, so the grid stays sharp.
    srcSet:
      size === "thumb"
        ? `${url(small)} ${small.width}w, ${url(preview)} ${preview.width}w`
        : undefined,
    width: variant.width,
    height: variant.height,
    alt: image.alt,
    name: `photo-${image.file}`,
    backdrop: size === "preview" ? url(small) : undefined,
  };
}

/** The photo some steps away in the same chapter, among those shown. */
export function getNeighbourJourneyImage(file: string, step: number) {
  const chapter = findJourneyImage(file)?.chapter;
  const pieces = getLoadedManifest(JOURNEY_MANIFEST);
  if (!chapter || !pieces) return;
  const shown = getChapterImages(chapter).filter((image) =>
    getJourneyPhoto(findPiece(pieces, image.file), image, "preview")
  );
  const index = shown.findIndex((image) => image.file === file);
  return index === -1 ? undefined : shown[index + step];
}
