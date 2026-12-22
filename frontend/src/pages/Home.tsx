import { useEffect, useState } from "react";
import { Container } from "../components/Container.tsx";
import {
  HomeImage,
  HomeLinkBox,
  HomeVideo,
  RotatingImages,
} from "../components/HomeLinkBox.tsx";
import { PageLayout } from "../components/PageLayout.tsx";
import { collections } from "../content/collections.ts";
import {
  EXPERIMENTS_MANIFEST,
  experiments,
  getExperimentMedia,
} from "../content/experiments.ts";
import data from "../content/home.json";
import {
  getPostCover,
  getPostManifest,
  journalPosts,
} from "../content/journal.ts";
import {
  fetchManifest,
  findPieceByFile,
  getUrl,
  useManifest,
  usePieces,
} from "../content/manifest.ts";
import type { Collection } from "../content/types.ts";

export function Home() {
  const { heading, line } = data.statement;

  return (
    <PageLayout title="Home">
      <Container tone="light" framed cornered>
        <h1>{heading}</h1>
        <p>{line}</p>
      </Container>
      <CollectionsBox />
      <ExperimentalBox />
      <JournalBox />
    </PageLayout>
  );
}

/** The collection released last, or undefined if there is none. */
function getLatestCollection() {
  return collections.reduce<Collection | undefined>(
    (latest, collection) =>
      !latest || collection.releaseDate > latest.releaseDate
        ? collection
        : latest,
    undefined,
  );
}

function CollectionsBox() {
  const collection = getLatestCollection();
  if (!collection) return <HomeLinkBox name="Collections" to="/collections" />;
  return <LatestCollectionBox collection={collection} />;
}

/** The first pieces of the latest collection, in their preview size. */
function LatestCollectionBox({ collection }: { collection: Collection }) {
  const { pieces } = usePieces(collection);
  const { intervalMs, shownArtworks } = data.collections;
  const sources = (pieces ?? [])
    .map((piece) => getUrl(piece.variants.preview, collection.id))
    .filter((src) => src !== undefined)
    .slice(0, shownArtworks);

  return (
    <HomeLinkBox name="Collections" to="/collections">
      {sources.length > 0 && (
        <RotatingImages sources={sources} intervalMs={intervalMs} />
      )}
    </HomeLinkBox>
  );
}

/** The newest post that has a file: a picture, or a looping video. */
function ExperimentalBox() {
  const { pieces } = useManifest(EXPERIMENTS_MANIFEST);
  const media = experiments
    .map((post) =>
      getExperimentMedia(findPieceByFile(pieces, post.file), post, "preview"),
    )
    .find((item) => item !== undefined);

  return (
    <HomeLinkBox name="Experimental" to="/experimental">
      {media?.video ? (
        <HomeVideo src={media.video} poster={media.src} />
      ) : (
        media?.src && <HomeImage src={media.src} />
      )}
    </HomeLinkBox>
  );
}

/** The cover of the newest post that has one. */
function JournalBox() {
  const [cover, setCover] = useState<string>();

  useEffect(() => {
    let isCurrent = true;
    (async () => {
      for (const post of journalPosts) {
        if (post.cover === null) continue;
        const pieces = await fetchManifest(getPostManifest(post)).catch(
          () => undefined,
        );
        const src = getPostCover(post, pieces)?.src;
        if (src) {
          if (isCurrent) setCover(src);
          return;
        }
      }
    })();
    return () => {
      isCurrent = false;
    };
  }, []);

  return (
    <HomeLinkBox name="Journal" to="/journal">
      {cover && <HomeImage src={cover} />}
    </HomeLinkBox>
  );
}
