import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { ShownImage } from "../content/types.ts";
import { loadedImages } from "../loadedImages.ts";
import styles from "./Artwork.module.css";

// IPFS gateways sometimes refuse a file that they deliver a moment later.
const RETRY_DELAYS = [1000, 3000, 8000];

interface ArtworkProps {
  /** Without an image, an empty placeholder. */
  image?: ShownImage;
  /** The width of the image on the page, for choosing from srcSet. */
  sizes?: string;
  /** A video can be started by hand when the visitor wants no motion. */
  playable?: boolean;
}

/** An image from IPFS in its own proportions, sharp corners and all. */
export function Artwork({ image, sizes, playable }: ArtworkProps) {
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

  if (!image) return <div className={styles.frame} />;

  const { src, srcSet, width, height, alt, name, backdrop, video } = image;
  const frameClass = image.transparent
    ? `${styles.frame} ${styles.transparent}`
    : styles.frame;
  const style: CSSProperties = {
    aspectRatio: `${width} / ${height}`,
    // The same image on the next page grows or shrinks from this place.
    viewTransitionName: name,
    backgroundImage: backdrop && `url("${backdrop}")`,
  };

  return (
    <div className={frameClass} style={style}>
      {video && status !== "failed" && (
        <LoopingVideo
          key={attempt}
          src={video}
          poster={src}
          alt={alt}
          playable={playable}
          onError={() => setStatus("failed")}
        />
      )}
      {!video && src && status !== "failed" && (
        <img
          className={status === "loaded" ? styles.loaded : styles.image}
          key={attempt}
          src={src}
          srcSet={srcSet}
          sizes={srcSet && sizes}
          width={width}
          height={height}
          alt={alt}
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
        <p className={styles.message}>
          {alt || "The image"} could not be loaded.
        </p>
      )}
    </div>
  );
}

interface LoopingVideoProps {
  src: string;
  /** The still frame, shown until the video plays. */
  poster?: string;
  alt: string;
  playable?: boolean;
  onError: () => void;
}

/**
 * A silent video that loops while it is in view, and loads only when it comes
 * near. Visitors who want no motion see its still frame instead.
 */
function LoopingVideo({ src, poster, alt, playable, onError }: LoopingVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [wantsStill] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    const video = videoRef.current;
    if (!video || wantsStill) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        // Browsers may refuse to play, for example to save power.
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [wantsStill]);

  return (
    <video
      ref={videoRef}
      className={styles.loaded}
      src={src}
      poster={poster}
      aria-label={alt || undefined}
      muted
      loop
      playsInline
      preload="none"
      controls={wantsStill && playable}
      onError={onError}
    />
  );
}
