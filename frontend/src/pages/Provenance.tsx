import { Container } from "../components/Container.tsx";
import { PageLayout } from "../components/PageLayout.tsx";
import {
  provenanceSections,
  provenanceUpdated,
} from "../content/provenance.ts";
import type { ProvenanceSection } from "../content/provenance.ts";
import { formatDate } from "../formatDate.ts";
import styles from "./Provenance.module.css";

export function Provenance() {
  return (
    <PageLayout title="Provenance">
      <header className={styles.header}>
        <h1>Provenance</h1>
        <p>
          {provenanceUpdated ? (
            <>
              Last updated:{" "}
              <time dateTime={provenanceUpdated}>
                {formatDate(provenanceUpdated)}
              </time>
            </>
          ) : (
            "[Last updated: date to come]"
          )}
        </p>
      </header>
      {provenanceSections.map((section) => (
        <Container key={section.id} tone="dark">
          <h2>{section.title}</h2>
          <SectionText section={section} />
        </Container>
      ))}
    </PageLayout>
  );
}

/** The artist's text, or an outline of what it will cover. */
function SectionText({ section }: { section: ProvenanceSection }) {
  if (section.text) {
    return section.text.split(/\n\s*\n/).map((paragraph) => (
      <p key={paragraph} className={styles.text}>
        {paragraph}
      </p>
    ));
  }

  return (
    <div className={styles.text}>
      <p>[Text to come. This part will cover:]</p>
      <ul className={styles.topics}>
        {section.topics.map((topic) => (
          <li key={topic}>{topic}</li>
        ))}
      </ul>
    </div>
  );
}
