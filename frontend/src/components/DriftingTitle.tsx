import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode, Ref } from "react";
import styles from "./DriftingTitle.module.css";

const canDriftInCss = CSS.supports("animation-timeline: scroll()");

interface DriftingTitleProps {
  children: ReactNode;
  className?: string;
  /** How fast it goes up the screen, as a share of the page's pace. */
  pace?: number;
  ref?: Ref<HTMLHeadingElement>;
}

/**
 * A page's title that goes up more slowly than the page while it scrolls.
 * Visitors who want no motion see it scroll with the page.
 */
export function DriftingTitle({
  children,
  className,
  pace = 0.7,
  ref,
}: DriftingTitleProps) {
  const ownRef = useRef<HTMLHeadingElement>(null);
  // How far it moves down the page for each pixel scrolled.
  const lag = 1 - pace;

  // Browsers that cannot tie an animation to scrolling get the drift here.
  useEffect(() => {
    const title = ownRef.current;
    if (canDriftInCss || !title) return;
    let frame = 0;
    const drift = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() =>
        title.style.setProperty("--drift", `${window.scrollY * lag}px`),
      );
    };
    drift();
    window.addEventListener("scroll", drift, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", drift);
    };
  }, [lag]);

  function setRefs(element: HTMLHeadingElement | null) {
    ownRef.current = element;
    if (typeof ref === "function") ref(element);
    else if (ref) ref.current = element;
  }

  const classes = className ? `${styles.title} ${className}` : styles.title;
  return (
    <h1
      ref={setRefs}
      className={classes}
      style={{ "--lag": lag } as CSSProperties}
    >
      {children}
    </h1>
  );
}
