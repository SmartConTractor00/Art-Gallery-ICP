import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import type { ShownImage } from "../content/types.ts";
import { preloadImage } from "../loadedImages.ts";
import { useGoBack } from "../useGoBack.ts";
import { Arrow } from "./Arrow.tsx";
import { Artwork } from "./Artwork.tsx";
import styles from "./ImageViewer.module.css";

export interface Neighbour {
  path: string;
  label: string;
  /** The image, loaded ahead so that it is there at once. */
  src?: string;
}

interface ImageViewerProps {
  title: string;
  /** Missing while it loads. */
  image?: ShownImage;
  hasFailed?: boolean;
  /** Back and Escape lead there. */
  parentPath: string;
  previous?: Neighbour;
  next?: Neighbour;
  /** Information on the right of the image. */
  children?: ReactNode;
}

/**
 * One image, large on white and a little left of the middle. Arrows, arrow
 * keys and swipes lead to the images before and after it.
 */
export function ImageViewer({
  title,
  image,
  hasFailed,
  parentPath,
  previous,
  next,
  children,
}: ImageViewerProps) {
  const { state } = useLocation();
  const navigate = useNavigate();
  const goBack = useGoBack(parentPath);
  const pageRef = useRef<HTMLElement>(null);

  useEffect(() => {
    preloadImage(previous?.src);
    preloadImage(next?.src);
  }, [previous?.src, next?.src]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const hasModifier =
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
      // A page that slides out or in under a finger is inert.
      const isInert = pageRef.current?.closest("[inert]");
      if (hasModifier || event.repeat || isInert) return;

      if (event.key === "Escape") goBack();
      const target = { ArrowLeft: previous, ArrowRight: next }[event.key];
      if (target) navigate(target.path, { replace: true, state });
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  const { width, height } = image ?? { width: 1, height: 1 };
  return (
    <main ref={pageRef} className={styles.page}>
      <title>{`${title} | gundars.xyz`}</title>
      {hasFailed ? (
        <p>The image could not be loaded. Please try again later.</p>
      ) : (
        <div className={styles.content}>
          <div
            className={styles.image}
            style={{ "--ratio": width / height } as CSSProperties}
          >
            <Artwork key={image?.name} image={image} playable />
          </div>
          {children}
        </div>
      )}
      {/* Replacing the history entry lets Back leave all images at once. */}
      <nav className={styles.arrows} aria-label="Images">
        {previous && (
          <Link
            to={previous.path}
            replace
            state={state}
            className={styles.previous}
            aria-label={`Previous: ${previous.label}`}
          >
            <Arrow direction="left" />
          </Link>
        )}
        {next && (
          <Link
            to={next.path}
            replace
            state={state}
            className={styles.next}
            aria-label={`Next: ${next.label}`}
          >
            <Arrow direction="right" />
          </Link>
        )}
      </nav>
    </main>
  );
}
