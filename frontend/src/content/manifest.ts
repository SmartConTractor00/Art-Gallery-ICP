import { useEffect, useState } from "react";
import { IPFS_GATEWAY } from "../config.ts";

// The parts of a collection's manifest.json that the website uses. The file is
// made by the artist's media script.
interface Manifest {
  pieces: Piece[];
}

export interface Piece {
  id: string;
  title: string;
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
}

const loadedManifests = new Map<string, Manifest>();

async function loadManifest(collectionId: string): Promise<Manifest> {
  const response = await fetch(`/data/${collectionId}/manifest.json`);
  if (!response.ok) throw new Error(`Manifest: HTTP ${response.status}`);
  const manifest: Manifest = await response.json();
  loadedManifests.set(collectionId, manifest);
  return manifest;
}

/** The pieces of a collection, or undefined while they load. */
export function usePieces(collectionId: string) {
  const [pieces, setPieces] = useState(
    loadedManifests.get(collectionId)?.pieces
  );
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    if (pieces) return;
    let isActive = true;
    loadManifest(collectionId).then(
      (manifest) => isActive && setPieces(manifest.pieces),
      () => isActive && setHasFailed(true)
    );
    return () => {
      isActive = false;
    };
  }, [collectionId, pieces]);

  return { pieces, hasFailed };
}

/** The best version of a piece that is on IPFS. */
export function getArtworkImage(piece: Piece) {
  const { full, preview } = piece.variants;
  const { ipfs, width, height } = full.ipfs ? full : preview;
  return { src: ipfs?.replace("ipfs://", IPFS_GATEWAY), width, height };
}
