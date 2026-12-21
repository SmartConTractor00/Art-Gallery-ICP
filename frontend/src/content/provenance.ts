import data from "./provenance.json";

// The boxes on Provenance. The texts live in provenance.json.
export interface ProvenanceSection {
  id: string;
  title: string;
  /** Paragraphs, separated by empty lines. Null until the artist writes it. */
  text: string | null;
  /** What the box will cover, shown while its text is missing. */
  topics: string[];
}

export const provenanceSections: ProvenanceSection[] = data.sections;
