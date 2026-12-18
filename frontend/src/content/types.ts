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
}
