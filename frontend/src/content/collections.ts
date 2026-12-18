import avif960 from "../assets/beginnings-cover/beginnings-cover-960.avif";
import avif1600 from "../assets/beginnings-cover/beginnings-cover-1600.avif";
import avif2560 from "../assets/beginnings-cover/beginnings-cover-2560.avif";
import webp960 from "../assets/beginnings-cover/beginnings-cover-960.webp";
import webp1600 from "../assets/beginnings-cover/beginnings-cover-1600.webp";
import webp2560 from "../assets/beginnings-cover/beginnings-cover-2560.webp";
import type { Collection } from "./types.ts";

// The artworks themselves come from each collection's manifest.
export const collections: Collection[] = [
  {
    id: "beginnings",
    title: "Beginnings",
    releaseDate: "2027-01-20",
    // For development. The whole collection follows at the release.
    shownPieces: 10,
    // Test image, until there are photographs of sketches or prints.
    cover: {
      src: webp1600,
      srcSet: `${webp960} 960w, ${webp1600} 1600w, ${webp2560} 2560w`,
      avifSrcSet: `${avif960} 960w, ${avif1600} 1600w, ${avif2560} 2560w`,
      sizes: "max(80vw, 35vh)",
      alt: "Line drawing of a face behind a row of green and yellow blocks",
    },
  },
];

export function findCollection(id: string | undefined) {
  return collections.find((collection) => collection.id === id);
}
