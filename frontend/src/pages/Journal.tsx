import { CoverBox } from "../components/CoverBox.tsx";
import { DriftingTitle } from "../components/DriftingTitle.tsx";
import { PageLayout } from "../components/PageLayout.tsx";
import {
  getPostCover,
  getPostManifest,
  getPostSlug,
  journalPosts,
} from "../content/journal.ts";
import type { JournalPost } from "../content/journal.ts";
import { useManifest } from "../content/manifest.ts";
import { getJournalPostPath } from "../paths.ts";

export function Journal() {
  return (
    <PageLayout title="Journal" wide>
      <DriftingTitle>Journal</DriftingTitle>
      {journalPosts.map((post) => (
        <PostBox key={getPostSlug(post)} post={post} />
      ))}
    </PageLayout>
  );
}

/** A post on the overview. The whole box opens the post. */
function PostBox({ post }: { post: JournalPost }) {
  const { pieces } = useManifest(getPostManifest(post));
  return (
    <CoverBox
      title={post.title}
      date={post.date}
      cover={getPostCover(post, pieces)}
      to={getJournalPostPath(post)}
    />
  );
}
