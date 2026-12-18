import { Grid, PageLayout } from "../components/PageLayout.tsx";
import { PhotoEntry } from "../components/PhotoEntry.tsx";
import { experiments } from "../content/placeholders.ts";

export function Experimental() {
  return (
    <PageLayout title="Experimental">
      <h1>Experimental</h1>
      <Grid>
        {experiments.map((entry) => (
          <PhotoEntry key={entry.id} entry={entry} />
        ))}
      </Grid>
    </PageLayout>
  );
}
