import { useEffect, useState } from "react";
import { IPFS_GATEWAY } from "../config.ts";
import type { Collection } from "./types.ts";

// The parts of a collection's manifest.json that the website uses. The file is
// made by the artist's media script.
interface Manifest {
  pieces: Piece[];
}

export interface Piece {
  id: string;
  title: string;
  /** Both are empty until the artist fills them in. */
  year: string;
  description: string;
  variants: {
    full: Variant;
    preview: Variant;
  };
}

interface Variant {
  width: number;
  height: number;
  /** "ipfs://<folder CID>/<file>". Missing until the file is on IPFS. */
  ipfs?: string;
  cid?: string;
}

const loadedManifests = new Map<string, Manifest>();

async function loadManifest(collectionId: string) {
  const response = await fetch(`/data/${collectionId}/manifest.json`);
  if (!response.ok) throw new Error(`Manifest: HTTP ${response.status}`);
  const manifest: Manifest = await response.json();
  loadedManifests.set(collectionId, manifest);
}

/** The shown pieces of a collection whose manifest is already here. */
export function getLoadedPieces({ id, shownPieces }: Collection) {
  return loadedManifests.get(id)?.pieces.slice(0, shownPieces);
}

/** The shown pieces of a collection, or undefined while they load. */
export function usePieces(collection: Collection) {
  const collectionId = collection.id;
  const [pieces, setPieces] = useState(() => getLoadedPieces(collection));
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    if (pieces) return;
    let isActive = true;
    loadManifest(collectionId).then(
      () => isActive && setPieces(getLoadedPieces(collection)),
      () => isActive && setHasFailed(true)
    );
    return () => {
      isActive = false;
    };
  }, [collection, collectionId, pieces]);

  return { pieces, hasFailed };
}

/** The best version of a piece that is on IPFS. */
export function getArtworkImage(piece: Piece) {
  const { full, preview } = piece.variants;
  const { ipfs, cid, width, height } = full.ipfs ? full : preview;
  return { src: ipfs?.replace("ipfs://", IPFS_GATEWAY), cid, width, height };
}
