import { Link } from "react-router";
import { Container } from "../components/Container.tsx";
import { PageLayout } from "../components/PageLayout.tsx";

export function NotFound() {
  return (
    <PageLayout title="Page not found">
      <Container tone="light">
        <h1>Page not found</h1>
        <p>
          <Link to="/">Go to Home</Link>
        </p>
      </Container>
    </PageLayout>
  );
}
