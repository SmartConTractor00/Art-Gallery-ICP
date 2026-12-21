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

/** When the texts last changed, as "2027-01-20". Null until they are written. */
export const provenanceUpdated: string | null = data.updated;
