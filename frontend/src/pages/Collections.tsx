import { ImageContainer } from "../components/Container.tsx";
import { PageLayout } from "../components/PageLayout.tsx";
import { collections } from "../content/placeholders.ts";

export function Collections() {
  return (
    <PageLayout title="Collections">
      <h1>Collections</h1>
      {collections.map((collection) => (
        <ImageContainer key={collection.id} image={collection.image}>
          <h2>{collection.title}</h2>
          <p>{collection.date}</p>
        </ImageContainer>
      ))}
    </PageLayout>
  );
}
