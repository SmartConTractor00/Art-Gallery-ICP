// The shapes the pages display. Pages never care where entries come from, so
// the placeholders can later be replaced by entries from the backend.
export interface Entry {
  id: string;
  title: string;
  text?: string;
  date?: string;
  image?: EntryImage;
}

export interface EntryImage {
  src: string;
  alt: string;
  /** Other sizes of the image, in the format of the HTML attributes. */
  srcSet?: string;
  avifSrcSet?: string;
  sizes?: string;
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
