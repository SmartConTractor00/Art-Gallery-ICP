import { useParams } from "react-router";
import { ImageViewer } from "../components/ImageViewer.tsx";
import type { Neighbour } from "../components/ImageViewer.tsx";
import {
  findPost,
  findPostPhoto,
  getNeighbourPostPhoto,
  getPhotoNumber,
  getPostManifest,
  getPostPhoto,
} from "../content/journal.ts";
import type { JournalPhoto } from "../content/journal.ts";
import { useManifest } from "../content/manifest.ts";
import { getJournalPhotoPath, getJournalPostPath } from "../paths.ts";
import { NotFound } from "./NotFound.tsx";
import styles from "./ExperimentPage.module.css";

/** A photo of a journal post, large, with its caption on the right. */
export function JournalPhotoPage() {
  const { slug = "", number = "" } = useParams();
  const post = findPost(slug);
  const photo = post && findPostPhoto(post, number);
  // A post that does not exist still asks for a manifest, which is harmless.
  const { pieces, hasFailed } = useManifest(
    post ? getPostManifest(post) : "journal"
  );
  const shown = post && photo && getPostPhoto(post, pieces, photo, "preview");

  // Only photos with a file have a page.
  if (!post || !photo || hasFailed || (pieces && !shown)) return <NotFound />;

  const label = (item: JournalPhoto) =>
    item.alt || `Photo ${getPhotoNumber(item)}`;
  const toNeighbour = (item?: JournalPhoto): Neighbour | undefined =>
    item && {
      path: getJournalPhotoPath(post, item),
      label: label(item),
      src: getPostPhoto(post, pieces, item, "preview")?.src,
    };

  return (
    <ImageViewer
      title={post.title}
      image={shown}
      parentPath={getJournalPostPath(post)}
      previous={toNeighbour(getNeighbourPostPhoto(post, number, -1))}
      next={toNeighbour(getNeighbourPostPhoto(post, number, 1))}
    >
      <div className={styles.caption}>
        <h1 className="visually-hidden">
          {label(photo)}, {post.title}
        </h1>
        {photo.caption && <p>{photo.caption}</p>}
      </div>
    </ImageViewer>
  );
}
