import { useState } from "react";
import type { CSSProperties } from "react";
import avif960 from "../assets/background/background-960.avif";
import avif1600 from "../assets/background/background-1600.avif";
import avif2560 from "../assets/background/background-2560.avif";
import webp960 from "../assets/background/background-960.webp";
import webp1600 from "../assets/background/background-1600.webp";
import webp2560 from "../assets/background/background-2560.webp";
import styles from "./Background.module.css";

export interface BackgroundLook {
  /** 0 is grey, 1 is the original colours. */
  saturation: number;
  /** Blur radius in pixels. */
  blur: number;
  /** Strength of the plain layer that keeps text readable, 0 to 1. */
  veil: number;
  /** Colour of that layer. Light grey unless set; white brightens the photo. */
  veilColor?: "white";
}

// The image covers the window and is 5:4, so tall windows need it wider than
// they are themselves.
const sizes = "max(100vw, 125vh)";

interface Layer {
  id: number;
  look: BackgroundLook;
}

/**
 * The one background image behind every page. A new look fades in over the old
 * one. Animating the blur itself would be too slow on weaker devices.
 */
export function Background({ look }: { look: BackgroundLook }) {
  const [layers, setLayers] = useState<Layer[]>([{ id: 0, look }]);

  const newest = layers[layers.length - 1];
  if (look !== newest.look) {
    setLayers([...layers, { id: newest.id + 1, look }]);
  }

  function removeLayersBelow(id: number) {
    setLayers((latest) => latest.filter((layer) => layer.id >= id));
  }

  return (
    <div className={styles.background} aria-hidden="true">
      {layers.map((layer) => (
        <BackgroundLayer
          key={layer.id}
          look={layer.look}
          fadesIn={layer.id > 0}
          onVisible={() => removeLayersBelow(layer.id)}
        />
      ))}
    </div>
  );
}

interface BackgroundLayerProps {
  look: BackgroundLook;
  fadesIn: boolean;
  onVisible: () => void;
}

function BackgroundLayer({ look, fadesIn, onVisible }: BackgroundLayerProps) {
  const style = {
    "--saturation": look.saturation,
    "--blur": `${look.blur}px`,
    "--veil": look.veil,
    "--veil-color": look.veilColor && `var(--${look.veilColor})`,
  } as CSSProperties;

  return (
    <div
      className={fadesIn ? `${styles.layer} ${styles.fadeIn}` : styles.layer}
      style={style}
      onAnimationEnd={onVisible}
    >
      <picture>
        <source
          type="image/avif"
          srcSet={`${avif960} 960w, ${avif1600} 1600w, ${avif2560} 2560w`}
          sizes={sizes}
        />
        <img
          className={styles.image}
          src={webp1600}
          srcSet={`${webp960} 960w, ${webp1600} 1600w, ${webp2560} 2560w`}
          sizes={sizes}
          alt=""
          decoding="sync"
          fetchPriority="high"
        />
      </picture>
      <div className={styles.veil} />
    </div>
  );
}
