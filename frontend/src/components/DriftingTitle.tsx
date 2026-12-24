import { useEffect, useRef } from "react";
import type { ReactNode, Ref } from "react";
import styles from "./DriftingTitle.module.css";

/**
 * How far the title moves down the page for each pixel scrolled. Keep equal to
 * DriftingTitle.module.css. 0.6 means it goes up the screen at 40% of the pace
 * of the page.
 */
const LAG = 0.6;

const canDriftInCss = CSS.supports("animation-timeline: scroll()");

interface DriftingTitleProps {
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLHeadingElement>;
}

/**
 * A page's title that goes up more slowly than the page while it scrolls.
 * Visitors who want no motion see it scroll with the page.
 */
export function DriftingTitle({
  children,
  className,
  ref,
}: DriftingTitleProps) {
  const ownRef = useRef<HTMLHeadingElement>(null);

  // Browsers that cannot tie an animation to scrolling get the drift here.
  useEffect(() => {
    const title = ownRef.current;
    if (canDriftInCss || !title) return;
    let frame = 0;
    const drift = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() =>
        title.style.setProperty("--drift", `${window.scrollY * LAG}px`),
      );
    };
    drift();
    window.addEventListener("scroll", drift, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", drift);
    };
  }, []);

  function setRefs(element: HTMLHeadingElement | null) {
    ownRef.current = element;
    if (typeof ref === "function") ref(element);
    else if (ref) ref.current = element;
  }

  const classes = className ? `${styles.title} ${className}` : styles.title;
  return (
    <h1 ref={setRefs} className={classes}>
      {children}
    </h1>
  );
}
