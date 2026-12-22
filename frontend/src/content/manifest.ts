import { useEffect, useState } from "react";
import { IPFS_GATEWAY } from "../config.ts";
import type { Collection, ShownImage } from "./types.ts";

// The parts of a manifest.json that the website uses. The artist's media script
// makes one for each collection, and one for the photos on About.
interface Manifest {
  pieces: Piece[];
}

export interface Piece {
  id: string;
  /** The file's name without extension: "B-001" or "J1-1". */
  file: string;
  title: string;
  /** Both are empty until the artist fills them in. */
  year?: string;
  description?: string;
  /** Whether the image has see-through parts. */
  transparent?: boolean;
  variants: {
    full?: Variant;
    preview: Variant;
    thumb?: Variant;
    /** A short silent video. Preview and thumb are then its still frames. */
    video?: Variant;
  };
}

interface Variant {
  width: number;
  height: number;
  /** "ipfs://<folder CID>/<file>". Missing until the file is on IPFS. */
  ipfs?: string;
  cid?: string;
  /** The file next to the manifest, for example "preview/J1-1.webp". */
  path?: string;
}

/** The number at the end of a name, without leading zeros: "C-BGN-0042" is "42". */
export function getFileNumber(name: string) {
  const digits = /\d+$/.exec(name)?.[0];
  return digits ? String(Number(digits)) : name;
}

/**
 * The piece's number in its collection, taken from its internal ID. The
 * artwork's address uses it, so it must never change.
 */
export function getPieceNumber(piece: Piece) {
  return getFileNumber(piece.id);
}

export function findPieceByFile(pieces: Piece[] | undefined, file: string) {
  return pieces?.find((piece) => piece.file === file);
}

export function findPieceByNumber(pieces: Piece[] | undefined, number: string) {
  return pieces?.find((piece) => getPieceNumber(piece) === number);
}

const loadedManifests = new Map<string, Piece[]>();

async function loadManifest(name: string) {
  const response = await fetch(`/data/${name}/manifest.json`);
  if (!response.ok) throw new Error(`Manifest: HTTP ${response.status}`);
  const manifest: Manifest = await response.json();
  loadedManifests.set(name, manifest.pieces);
}

/** The pieces of a manifest, loaded once. */
export async function fetchManifest(name: string) {
  if (!loadedManifests.has(name)) await loadManifest(name);
  return loadedManifests.get(name);
}

/** The pieces of a manifest that is already here. */
export function getLoadedManifest(name: string) {
  return loadedManifests.get(name);
}

/** The pieces of a manifest, or undefined while it loads. */
export function useManifest(name: string) {
  const [pieces, setPieces] = useState(() => loadedManifests.get(name));
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    if (pieces) return;
    let isActive = true;
    loadManifest(name).then(
      () => isActive && setPieces(loadedManifests.get(name)),
      () => isActive && setHasFailed(true)
    );
    return () => {
      isActive = false;
    };
  }, [name, pieces]);

  return { pieces, hasFailed };
}

/** The shown pieces of a collection whose manifest is already here. */
export function getLoadedPieces({ id, shownPieces }: Collection) {
  return loadedManifests.get(id)?.slice(0, shownPieces);
}

/** The shown pieces of a collection, or undefined while they load. */
export function usePieces(collection: Collection) {
  const { pieces, hasFailed } = useManifest(collection.id);
  return { pieces: pieces?.slice(0, collection.shownPieces), hasFailed };
}

/**
 * The address of a file on IPFS, through the configured gateway. Given the
 * manifest's name, a file that is not on IPFS yet comes from next to the
 * manifest, so photos can be checked before they are uploaded.
 */
export function getUrl(variant: Variant | undefined, manifest?: string) {
  if (variant?.ipfs) return variant.ipfs.replace("ipfs://", IPFS_GATEWAY);
  if (manifest && variant?.path) return `/data/${manifest}/${variant.path}`;
}

/** The best version of a piece that is on IPFS. */
export function getArtworkImage(piece: Piece) {
  const { full, preview } = piece.variants;
  const { cid, width, height } = full?.ipfs ? full : preview;
  return { src: getUrl(full?.ipfs ? full : preview), cid, width, height };
}

/** An artwork as it is shown. */
export function getArtworkPhoto(piece: Piece): ShownImage {
  return {
    ...getArtworkImage(piece),
    alt: piece.title,
    name: `artwork-${piece.id}`,
  };
}

/**
 * A photo or video as a page shows it, or undefined while it has no file. The
 * files come from IPFS, or else from next to the manifest.
 */
export function getPhoto(
  piece: Piece | undefined,
  manifest: string,
  size: "thumb" | "preview",
  alt: string,
  name: string
): ShownImage | undefined {
  const { preview, thumb, video } = piece?.variants ?? {};
  const url = (variant?: Variant) => getUrl(variant, manifest);
  if (!preview || !url(preview)) return;
  const small = thumb && url(thumb) ? thumb : preview;
  const shape = video ?? preview;
  return {
    src: url(size === "thumb" ? small : preview),
    // Wide windows get the larger version, so grids stay sharp.
    srcSet:
      size === "thumb" && !video
        ? `${url(small)} ${small.width}w, ${url(preview)} ${preview.width}w`
        : undefined,
    width: shape.width,
    height: shape.height,
    alt,
    name,
    backdrop: size === "preview" && !piece?.transparent ? url(small) : undefined,
    video: url(video),
    transparent: piece?.transparent,
  };
}
