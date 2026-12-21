import { useParams } from "react-router";
import { ImageViewer } from "../components/ImageViewer.tsx";
import type { Neighbour } from "../components/ImageViewer.tsx";
import {
  findJourneyImage,
  getChapterTitle,
  getJourneyPhoto,
  getNeighbourJourneyImage,
  JOURNEY_MANIFEST,
} from "../content/journey.ts";
import type { JourneyImage } from "../content/journey.ts";
import { findPieceByFile, useManifest } from "../content/manifest.ts";
import { getJourneyPhotoPath } from "../paths.ts";
import { NotFound } from "./NotFound.tsx";

/** A photo from the journey on About, large and without information. */
export function JourneyPhotoPage() {
  const { file = "" } = useParams();
  const found = findJourneyImage(file);
  const { pieces, hasFailed } = useManifest(JOURNEY_MANIFEST);
  const piece = findPieceByFile(pieces, file);
  const photo = found && getJourneyPhoto(piece, found.image, "preview");

  // Only photos with a file have a page.
  if (!found || hasFailed || (pieces && !photo)) return <NotFound />;

  const { chapter } = found;
  const toNeighbour = (image?: JourneyImage): Neighbour | undefined =>
    image && {
      path: getJourneyPhotoPath(image.file),
      label: image.alt || `Photo ${image.file}`,
      src: getJourneyPhoto(findPieceByFile(pieces, image.file), image, "preview")
        ?.src,
    };

  return (
    <ImageViewer
      title={getChapterTitle(chapter)}
      image={photo}
      parentPath="/about"
      previous={toNeighbour(getNeighbourJourneyImage(file, -1))}
      next={toNeighbour(getNeighbourJourneyImage(file, 1))}
    >
      <h1 className="visually-hidden">
        {found.image.alt || `Photo ${file}`}, {getChapterTitle(chapter)}
      </h1>
    </ImageViewer>
  );
}
