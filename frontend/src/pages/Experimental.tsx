import { Link } from "react-router";
import { Artwork } from "../components/Artwork.tsx";
import { PageLayout } from "../components/PageLayout.tsx";
import {
  EXPERIMENTS_MANIFEST,
  experiments,
  findExperimentPiece,
  getExperimentMedia,
  getExperimentNumber,
} from "../content/experiments.ts";
import type { Experiment } from "../content/experiments.ts";
import type { Piece } from "../content/manifest.ts";
import { useManifest } from "../content/manifest.ts";
import { getExperimentPath } from "../paths.ts";
import { fromParent } from "../useGoBack.ts";
import styles from "./Experimental.module.css";

export function Experimental() {
  // Without the manifest, every post shows as a placeholder.
  const { pieces } = useManifest(EXPERIMENTS_MANIFEST);

  return (
    <PageLayout title="Experimental">
      <h1>Experimental</h1>
      <ul className={styles.grid}>
        {experiments.map((post) => (
          <li key={post.file}>
            <Post post={post} pieces={pieces} />
          </li>
        ))}
      </ul>
    </PageLayout>
  );
}

/** One square of the grid: the experiment and nothing else. */
function Post({ post, pieces }: { post: Experiment; pieces?: Piece[] }) {
  const media = getExperimentMedia(
    findExperimentPiece(pieces, post.file),
    post,
    "thumb"
  );
  if (!media) {
    return <div className={styles.placeholder}>{post.file}</div>;
  }

  return (
    <Link
      to={getExperimentPath(post)}
      state={fromParent}
      aria-label={post.alt || `Experiment ${getExperimentNumber(post)}`}
      className={styles.post}
    >
      {/* Every post fills a square, whatever its own shape. */}
      <Artwork
        image={{ ...media, width: 1, height: 1 }}
        sizes="(min-width: 48rem) 22rem, 33vw"
      />
    </Link>
  );
}
