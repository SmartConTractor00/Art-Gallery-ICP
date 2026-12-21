// The shapes the pages display.
export interface EntryImage {
  src: string;
  alt: string;
  /** Other sizes of the image, in the format of the HTML attributes. */
  srcSet?: string;
  avifSrcSet?: string;
  sizes?: string;
}

/** An image from IPFS as a page shows it. */
export interface ShownImage {
  /** Missing while the file is not on IPFS. */
  src?: string;
  srcSet?: string;
  width: number;
  height: number;
  alt: string;
  /** Unique on the page: the same image on the next page grows from here. */
  name: string;
  /** A smaller version that is shown until the image arrives. */
  backdrop?: string;
  /** A silent video that loops in place of the image, which becomes its still. */
  video?: string;
  /** See-through parts stay see-through: no backdrop and no shadow. */
  transparent?: boolean;
}

export interface Collection {
  id: string;
  title: string;
  /** For example "2027-01-20". */
  releaseDate: string;
  /** How many pieces of the manifest the page shows. */
  shownPieces: number;
  cover?: EntryImage;
}
