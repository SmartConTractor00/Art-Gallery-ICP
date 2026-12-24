import { Container } from "../components/Container.tsx";
import { DriftingTitle } from "../components/DriftingTitle.tsx";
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
      <Container tone="dark">
        <header className={styles.header}>
          <DriftingTitle>Provenance</DriftingTitle>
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
      </Container>
      {provenanceSections.map((section) => (
        <Container key={section.id} tone="dark">
          <h2>{section.title}</h2>
          <SectionText section={section} />
        </Container>
      ))}
    </PageLayout>
  );
}

/** The artist's text: paragraphs, subheadings and lists. */
function SectionText({ section }: { section: ProvenanceSection }) {
  return (
    <div className={styles.text}>
      {section.text.map((block) => {
        if (block.startsWith("### ")) {
          return <h3 key={block}>{block.slice(4)}</h3>;
        }
        if (block.startsWith("- ")) {
          return (
            <ul key={block} className={styles.list}>
              {block.split("\n").map((line) => (
                <li key={line}>{line.replace(/^- /, "")}</li>
              ))}
            </ul>
          );
        }
        return <p key={block}>{block}</p>;
      })}
    </div>
  );
}
