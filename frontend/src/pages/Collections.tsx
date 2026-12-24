import { CoverBox } from "../components/CoverBox.tsx";
import { DriftingTitle } from "../components/DriftingTitle.tsx";
import { PageLayout } from "../components/PageLayout.tsx";
import { collections } from "../content/collections.ts";

export function Collections() {
  return (
    <PageLayout title="Collections" wide>
      <DriftingTitle>Collections</DriftingTitle>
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
