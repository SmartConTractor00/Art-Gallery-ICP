import data from "./experiments.json";
import {
  findPieceByFile,
  getFileNumber,
  getLoadedManifest,
  getPhoto,
} from "./manifest.ts";
import type { Piece } from "./manifest.ts";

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
  return getFileNumber(file);
}

export function findExperiment(number: string) {
  return experiments.find((post) => getExperimentNumber(post) === number);
}

/** A post as it is shown, or undefined while it has no file. */
export function getExperimentMedia(
  piece: Piece | undefined,
  post: Experiment,
  size: "thumb" | "preview"
) {
  const name = `experiment-${post.file}`;
  return getPhoto(piece, EXPERIMENTS_MANIFEST, size, post.alt, name);
}

/** The post some steps away, among those with a file. */
export function getNeighbourExperiment(number: string, step: number) {
  const pieces = getLoadedManifest(EXPERIMENTS_MANIFEST);
  if (!pieces) return;
  const shown = experiments.filter((post) =>
    getExperimentMedia(findPieceByFile(pieces, post.file), post, "preview")
  );
  const index = shown.findIndex((post) => getExperimentNumber(post) === number);
  return index === -1 ? undefined : shown[index + step];
}
