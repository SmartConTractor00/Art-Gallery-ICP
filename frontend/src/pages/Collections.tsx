import { ImageContainer } from "../components/Container.tsx";
import { PageLayout } from "../components/PageLayout.tsx";
import { collections } from "../content/collections.ts";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "long",
  timeZone: "UTC",
});

export function Collections() {
  return (
    <PageLayout title="Collections">
      <h1>Collections</h1>
      {collections.map(({ id, title, releaseDate, cover }) => (
        <ImageContainer key={id} image={cover} fullWidth>
          <h2>{title}</h2>
          <p>
            <time dateTime={releaseDate}>
              {dateFormat.format(new Date(releaseDate))}
            </time>
          </p>
        </ImageContainer>
      ))}
    </PageLayout>
  );
}
