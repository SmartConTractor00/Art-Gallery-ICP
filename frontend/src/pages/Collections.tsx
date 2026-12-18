import { CollectionBox } from "../components/CollectionBox.tsx";
import { PageLayout } from "../components/PageLayout.tsx";
import { collections } from "../content/collections.ts";

export function Collections() {
  return (
    <PageLayout title="Collections" wide>
      <h1>Collections</h1>
      {collections.map((collection) => (
        <CollectionBox key={collection.id} collection={collection} />
      ))}
    </PageLayout>
  );
}
