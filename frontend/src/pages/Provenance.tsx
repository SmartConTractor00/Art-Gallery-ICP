import { Container } from "../components/Container.tsx";
import { PageLayout } from "../components/PageLayout.tsx";
import { provenance } from "../content/placeholders.ts";

export function Provenance() {
  return (
    <PageLayout title="Provenance">
      <h1>Provenance</h1>
      {provenance.map((section) => (
        <Container key={section.id} tone="dark">
          <h2>{section.title}</h2>
          <p>{section.text}</p>
        </Container>
      ))}
    </PageLayout>
  );
}
