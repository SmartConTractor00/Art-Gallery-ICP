import { useState } from "react";
import type { EntryImage } from "../content/types.ts";
import styles from "./ImageFrame.module.css";

/** Fills its parent with an image, or a placeholder if there is none to show. */
export function ImageFrame({ image }: { image?: EntryImage }) {
  const [failedSrc, setFailedSrc] = useState<string>();

  if (!image || image.src === failedSrc) {
    return <div className={styles.placeholder}>[Image]</div>;
  }

  return (
    <picture>
      {image.avifSrcSet && (
        <source
          type="image/avif"
          srcSet={image.avifSrcSet}
          sizes={image.sizes}
        />
      )}
      <img
        className={styles.image}
        src={image.src}
        srcSet={image.srcSet}
        sizes={image.sizes}
        alt={image.alt}
        loading="lazy"
        onError={() => setFailedSrc(image.src)}
      />
    </picture>
  );
}
