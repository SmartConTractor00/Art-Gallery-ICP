import { useEffect, useState } from "react";
import { getArtworkImage } from "../content/manifest.ts";
import type { Piece } from "../content/manifest.ts";
import styles from "./Artwork.module.css";

// IPFS gateways sometimes refuse a file that they deliver a moment later.
const RETRY_DELAYS = [1000, 3000, 8000];

/** An artwork in its own proportions. Without a piece, an empty placeholder. */
export function Artwork({ piece }: { piece?: Piece }) {
  const [status, setStatus] = useState<"loading" | "loaded" | "failed">(
    "loading"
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

  if (!piece) return <div className={styles.frame} />;

  const { src, width, height } = getArtworkImage(piece);
  return (
    <div
      className={styles.frame}
      style={{ aspectRatio: `${width} / ${height}` }}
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
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("failed")}
        />
      )}
      {(!src || (status === "failed" && retryDelay === undefined)) && (
        <p className={styles.message}>{piece.title} could not be loaded.</p>
      )}
    </div>
  );
}
