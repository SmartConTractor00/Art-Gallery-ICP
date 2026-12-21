import { CoverBox } from "../components/CoverBox.tsx";
import { PageLayout } from "../components/PageLayout.tsx";
import { journal } from "../content/placeholders.ts";

export function Journal() {
  return (
    <PageLayout title="Journal" wide>
      <h1>Journal</h1>
      {/* The posts open once their pages exist. */}
      {journal.map(({ id, title, date, image }) => (
        <CoverBox key={id} title={title} date={date ?? "[Date]"} cover={image} />
      ))}
    </PageLayout>
  );
}
