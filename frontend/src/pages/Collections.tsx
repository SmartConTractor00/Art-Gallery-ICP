import { CoverBox } from "../components/CoverBox.tsx";
import { PageLayout } from "../components/PageLayout.tsx";
import { collections } from "../content/collections.ts";

export function Collections() {
  return (
    <PageLayout title="Collections" wide>
      <h1>Collections</h1>
      {collections.map(({ id, title, releaseDate, cover }) => (
        <CoverBox
          key={id}
          title={title}
          date={releaseDate}
          cover={cover}
          to={`/collections/${id}`}
          blurred
        />
      ))}
    </PageLayout>
  );
}
