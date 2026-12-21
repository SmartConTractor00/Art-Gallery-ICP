import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { ShownImage } from "../content/types.ts";
import { loadedImages } from "../loadedImages.ts";
import corners from "./corners.module.css";
import styles from "./Artwork.module.css";

// IPFS gateways sometimes refuse a file that they deliver a moment later.
const RETRY_DELAYS = [1000, 3000, 8000];

interface ArtworkProps {
  /** Without an image, an empty placeholder. */
  image?: ShownImage;
  /** The width of the image on the page, for choosing from srcSet. */
  sizes?: string;
  /** A video gets a button to pause and resume it. */
  playable?: boolean;
  /** No shadow, for images that touch each other. */
  flat?: boolean;
}

/** An image from IPFS in its own proportions, sharp corners and all. */
export function Artwork({ image, sizes, playable, flat }: ArtworkProps) {
  const [status, setStatus] = useState<"loading" | "loaded" | "failed">(
    image?.src && loadedImages.has(image.src) ? "loaded" : "loading"
  );
  const [attempt, setAttempt] = useState(0);
  const retryDelay = RETRY_DELAYS[attempt];
  // Visitors who want no motion see a still until they press Play.
  const [isPaused, setIsPaused] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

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
  const frameClasses = [styles.frame];
  if (image.transparent) frameClasses.push(styles.transparent);
  if (flat) frameClasses.push(styles.flat);
  const frameClass = frameClasses.join(" ");
  const style: CSSProperties = {
    aspectRatio: `${width} / ${height}`,
    // The same image on the next page grows or shrinks from this place.
    viewTransitionName: name,
    backgroundImage: backdrop && `url("${backdrop}")`,
  };

  const frame = (
    <div className={frameClass} style={style}>
      {video && status !== "failed" && (
        <LoopingVideo
          key={attempt}
          src={video}
          poster={src}
          alt={alt}
          isPaused={isPaused}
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

  if (!video || !playable || status === "failed") return frame;
  return (
    <>
      {frame}
      <button
        type="button"
        className={`${styles.playButton} ${corners.corners}`}
        onClick={() => setIsPaused(!isPaused)}
      >
        {isPaused ? "Play" : "Pause"}
      </button>
    </>
  );
}

interface LoopingVideoProps {
  src: string;
  /** The still frame, shown until the video plays. */
  poster?: string;
  alt: string;
  isPaused: boolean;
  onError: () => void;
}

/**
 * A silent video that loops while it is in view, and loads only when it comes
 * near. While paused, it stays where it stopped.
 */
function LoopingVideo({ src, poster, alt, isPaused, onError }: LoopingVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isPaused) {
      video.pause();
      return;
    }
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
  }, [isPaused]);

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
      onError={onError}
    />
  );
}
