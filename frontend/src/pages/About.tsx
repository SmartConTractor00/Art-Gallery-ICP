import { Container } from "../components/Container.tsx";
import { Grid, PageLayout } from "../components/PageLayout.tsx";
import { PhotoEntry } from "../components/PhotoEntry.tsx";
import { journey } from "../content/placeholders.ts";

export function About() {
  return (
    <PageLayout title="About">
      <h1>About</h1>
      <Grid>
        {journey.map((entry) => (
          <PhotoEntry key={entry.id} entry={entry} />
        ))}
      </Grid>
      <Container tone="dark">
        <h2>Contact</h2>
        <p>[Contact details]</p>
      </Container>
    </PageLayout>
  );
}
