import data from "./experiments.json";
import { getLoadedManifest, getUrl } from "./manifest.ts";
import type { Piece } from "./manifest.ts";
import type { ShownImage } from "./types.ts";

// The posts on Experimental, newest first. Their order, descriptions and
// captions live in experiments.json; the files come from the manifest.
export const EXPERIMENTS_MANIFEST = "experimental";

export interface Experiment {
  /** The file's name without extension, as in the manifest: "E-12". */
  file: string;
  /** A short description for people who cannot see the post. */
  alt: string;
  /** Shown beside the large view. Most posts have none. */
  caption: string | null;
}

export const experiments: Experiment[] = data.posts;

/** The post's number in its address: "E-12" is "12". */
export function getExperimentNumber({ file }: Experiment) {
  const digits = /\d+$/.exec(file)?.[0];
  return digits ? String(Number(digits)) : file;
}

export function findExperiment(number: string) {
  return experiments.find((post) => getExperimentNumber(post) === number);
}

export function findExperimentPiece(pieces: Piece[] | undefined, file: string) {
  return pieces?.find((piece) => piece.file === file);
}

/** A post as it is shown, or undefined while it has no file. */
export function getExperimentMedia(
  piece: Piece | undefined,
  post: Experiment,
  size: "thumb" | "preview"
): ShownImage | undefined {
  const { preview, thumb, video } = piece?.variants ?? {};
  const url = (variant: typeof preview) =>
    getUrl(variant, EXPERIMENTS_MANIFEST);
  if (!url(preview) || !preview) return;
  const small = url(thumb) && thumb ? thumb : preview;
  const still = size === "thumb" ? small : preview;
  const shape = video ?? preview;
  return {
    src: url(still),
    srcSet:
      size === "thumb" && !video
        ? `${url(small)} ${small.width}w, ${url(preview)} ${preview.width}w`
        : undefined,
    width: shape.width,
    height: shape.height,
    alt: post.alt,
    name: `experiment-${post.file}`,
    backdrop: size === "preview" && !piece?.transparent ? url(small) : undefined,
    video: url(video),
    transparent: piece?.transparent,
  };
}

/** The post some steps away, among those with a file. */
export function getNeighbourExperiment(number: string, step: number) {
  const pieces = getLoadedManifest(EXPERIMENTS_MANIFEST);
  if (!pieces) return;
  const shown = experiments.filter((post) =>
    getExperimentMedia(findExperimentPiece(pieces, post.file), post, "preview")
  );
  const index = shown.findIndex((post) => getExperimentNumber(post) === number);
  return index === -1 ? undefined : shown[index + step];
}
