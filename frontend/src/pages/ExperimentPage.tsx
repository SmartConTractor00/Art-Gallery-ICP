import { useParams } from "react-router";
import { ImageViewer } from "../components/ImageViewer.tsx";
import type { Neighbour } from "../components/ImageViewer.tsx";
import {
  EXPERIMENTS_MANIFEST,
  findExperiment,
  findExperimentPiece,
  getExperimentMedia,
  getExperimentNumber,
  getNeighbourExperiment,
} from "../content/experiments.ts";
import type { Experiment } from "../content/experiments.ts";
import { useManifest } from "../content/manifest.ts";
import { getExperimentPath } from "../paths.ts";
import { NotFound } from "./NotFound.tsx";
import styles from "./ExperimentPage.module.css";

/** One experiment, large, with its caption on the right when it has one. */
export function ExperimentPage() {
  const { number = "" } = useParams();
  const post = findExperiment(number);
  const { pieces, hasFailed } = useManifest(EXPERIMENTS_MANIFEST);
  const media =
    post &&
    getExperimentMedia(findExperimentPiece(pieces, post.file), post, "preview");

  // Only posts with a file have a page.
  if (!post || hasFailed || (pieces && !media)) return <NotFound />;

  const label = (item: Experiment) =>
    item.alt || `Experiment ${getExperimentNumber(item)}`;
  const toNeighbour = (item?: Experiment): Neighbour | undefined =>
    item && {
      path: getExperimentPath(item),
      label: label(item),
      src: getExperimentMedia(
        findExperimentPiece(pieces, item.file),
        item,
        "preview"
      )?.src,
    };

  return (
    <ImageViewer
      title={`Experiment ${number}`}
      image={media}
      parentPath="/experimental"
      previous={toNeighbour(getNeighbourExperiment(number, -1))}
      next={toNeighbour(getNeighbourExperiment(number, 1))}
    >
      <div className={styles.caption}>
        <h1 className="visually-hidden">{label(post)}</h1>
        {post.caption && <p>{post.caption}</p>}
      </div>
    </ImageViewer>
  );
}
