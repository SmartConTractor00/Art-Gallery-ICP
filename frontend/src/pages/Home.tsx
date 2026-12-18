import { Container } from "../components/Container.tsx";
import { PageLayout } from "../components/PageLayout.tsx";

export function Home() {
  return (
    <PageLayout title="Home">
      <Container tone="light" framed>
        <h1>Beginnings are such delicate times</h1>
        <p>20.01. first of many.</p>
      </Container>
    </PageLayout>
  );
}
