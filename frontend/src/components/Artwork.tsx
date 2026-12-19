import { useEffect, useState } from "react";
import { getArtworkImage } from "../content/manifest.ts";
import type { Piece } from "../content/manifest.ts";
import { loadedImages } from "../loadedImages.ts";
import styles from "./Artwork.module.css";

// IPFS gateways sometimes refuse a file that they deliver a moment later.
const RETRY_DELAYS = [1000, 3000, 8000];

/** An artwork in its own proportions. Without a piece, an empty placeholder. */
export function Artwork({ piece }: { piece?: Piece }) {
  const image = piece && getArtworkImage(piece);
  const [status, setStatus] = useState<"loading" | "loaded" | "failed">(
    image?.src && loadedImages.has(image.src) ? "loaded" : "loading"
  );
  const [attempt, setAttempt] = useState(0);
  const retryDelay = RETRY_DELAYS[attempt];

  useEffect(() => {
    if (status !== "failed" || retryDelay === undefined) return;
    const timer = setTimeout(() => {
      setAttempt(attempt + 1);
      setStatus("loading");
    }, retryDelay);
    return () => clearTimeout(timer);
  }, [status, attempt, retryDelay]);

  if (!piece || !image) return <div className={styles.frame} />;

  const { src, width, height } = image;
  return (
    <div
      className={styles.frame}
      style={{
        aspectRatio: `${width} / ${height}`,
        // The same artwork on the next page grows or shrinks from this place.
        viewTransitionName: `artwork-${piece.id}`,
      }}
    >
      {src && status !== "failed" && (
        <img
          className={status === "loaded" ? styles.loaded : styles.image}
          key={attempt}
          src={src}
          width={width}
          height={height}
          alt={piece.title}
          loading="lazy"
          decoding="sync"
          onLoad={() => {
            loadedImages.add(src);
            setStatus("loaded");
          }}
          onError={() => setStatus("failed")}
        />
      )}
      {(!src || (status === "failed" && retryDelay === undefined)) && (
        <p className={styles.message}>{piece.title} could not be loaded.</p>
      )}
    </div>
  );
}
