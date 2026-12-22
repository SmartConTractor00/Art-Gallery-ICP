import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { prefersReducedMotion, useIsVisible } from "./useIsVisible.ts";
import corners from "./corners.module.css";
import styles from "./HomeLinkBox.module.css";

interface HomeLinkBoxProps {
  /** The page's name, shown large in the middle. */
  name: string;
  to: string;
  /** What fills the box under the white wash. Without it, plain gray. */
  children?: ReactNode;
}

/** A box on Home that opens one of the pages. */
export function HomeLinkBox({ name, to, children }: HomeLinkBoxProps) {
  return (
    <Link to={to} className={`${styles.box} ${corners.corners}`}>
      {children && <div className={styles.media}>{children}</div>}
      <h2 className={styles.name}>{name}</h2>
    </Link>
  );
}

// The pictures are decoration: the box's name says where it leads.

/** A picture that fills the box. If it fails, the box stays gray. */
export function HomeImage({ src }: { src: string }) {
  const [hasFailed, setHasFailed] = useState(false);
  if (hasFailed) return null;
  return (
    <img
      className={styles.fill}
      src={src}
      alt=""
      loading="lazy"
      onError={() => setHasFailed(true)}
    />
  );
}

/**
 * Pictures that follow each other with a hard cut, once all of them are here.
 * The change stops while the box is out of sight, and never starts for
 * visitors who want no motion.
 */
export function RotatingImages({
  sources,
  intervalMs,
}: {
  sources: string[];
  intervalMs: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isVisible = useIsVisible(ref);
  const [loaded, setLoaded] = useState<string[]>();
  const [index, setIndex] = useState(0);
  const key = sources.join(" ");
  const canRotate = sources.length > 1 && !prefersReducedMotion();
  const isActive = canRotate && isVisible;

  // Loads all of them the first time the box is in sight.
  useEffect(() => {
    if (!isActive || loaded) return;
    let isCurrent = true;
    const loading = key.split(" ").map((src) => {
      const image = new Image();
      image.src = src;
      return image.decode().then(
        () => src,
        () => undefined,
      );
    });
    Promise.all(loading).then((results) => {
      if (isCurrent) setLoaded(results.filter((src) => src !== undefined));
    });
    return () => {
      isCurrent = false;
    };
  }, [isActive, loaded, key]);

  useEffect(() => {
    if (!isActive || !loaded || loaded.length < 2) return;
    const timer = setInterval(
      () => setIndex((current) => (current + 1) % loaded.length),
      intervalMs,
    );
    return () => clearInterval(timer);
  }, [isActive, loaded, intervalMs]);

  const shown = loaded && loaded.length > 0 ? loaded : sources.slice(0, 1);
  return (
    <div ref={ref} className={styles.fill}>
      {shown.map((src, position) => (
        <img
          key={src}
          className={position === index ? styles.fill : styles.hidden}
          src={src}
          alt=""
          loading="lazy"
        />
      ))}
    </div>
  );
}

/**
 * A silent video that loops while the box is in sight. Its still shows while
 * it loads, if it fails, and for visitors who want no motion.
 */
export function HomeVideo({ src, poster }: { src: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const isVisible = useIsVisible(ref);
  const [hasFailed, setHasFailed] = useState(false);
  const isStill = hasFailed || prefersReducedMotion();

  useEffect(() => {
    const video = ref.current;
    if (!video || isStill) return;
    if (isVisible) {
      // Browsers may refuse to play, for example to save power.
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [isVisible, isStill]);

  if (isStill) return poster ? <HomeImage src={poster} /> : null;
  return (
    <video
      ref={ref}
      className={styles.fill}
      src={src}
      poster={poster}
      aria-hidden="true"
      muted
      loop
      playsInline
      preload="metadata"
      onError={() => setHasFailed(true)}
    />
  );
}
