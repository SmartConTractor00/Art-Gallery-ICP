import data from "./provenance.json";

// The boxes on Provenance. The texts live in provenance.json.
export interface ProvenanceSection {
  id: string;
  title: string;
  /**
   * One paragraph per item. An item starting with "### " is a subheading, and
   * one made of lines starting with "- " is a list. Square brackets mark what
   * is still to come.
   */
  text: string[];
}

export const provenanceSections: ProvenanceSection[] = data.sections;

/** When the texts last changed, as "2027-01-20". Null until they are final. */
export const provenanceUpdated: string | null = data.updated;
