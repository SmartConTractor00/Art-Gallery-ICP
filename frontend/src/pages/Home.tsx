import { Container } from "../components/Container.tsx";
import { PageLayout } from "../components/PageLayout.tsx";

export function Home() {
  return (
    <PageLayout title="Home">
      <Container tone="light" framed>
        <h1>[Home title]</h1>
        <p>[Introduction to the artistic identity]</p>
      </Container>
    </PageLayout>
  );
}
