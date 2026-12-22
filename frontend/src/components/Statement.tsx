import { useEffect, useLayoutEffect, useRef } from "react";
import { Container } from "./Container.tsx";
import { prefersReducedMotion } from "./useIsVisible.ts";
import styles from "./Statement.module.css";

interface StatementProps {
  /** The title before the word that stays, which ends its first line. */
  before: string;
  /** Stays in place on the screen while the rest scrolls away. */
  word: string;
  /** The title's second line. */
  after: string;
  line: string;
}

const canDriftInCss = CSS.supports("animation-timeline: scroll()");

/**
 * The statement on Home. While the page scrolls, its box and line move with
 * it, the title follows at half the speed, and one word stays where it was.
 * That word takes the visitor back to the top.
 */
export function Statement({ before, word, after, line }: StatementProps) {
  const layoutRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const gapRef = useRef<HTMLSpanElement>(null);

  // Places the word over its gap in the title, as it is at the very top.
  useLayoutEffect(() => {
    const title = titleRef.current;
    const gap = gapRef.current;
    const layout = layoutRef.current;
    if (!title || !gap || !layout) return;
    const place = () => {
      const page = gap.closest("[data-layer]");
      const { top, left } = getOffset(gap, page);
      layout.style.setProperty("--word-top", `${top}px`);
      layout.style.setProperty("--word-left", `${left}px`);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(title);
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, []);

  // Browsers that cannot tie an animation to scrolling get the drift here.
  useEffect(() => {
    const title = titleRef.current;
    if (canDriftInCss || !title) return;
    let frame = 0;
    const drift = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() =>
        title.style.setProperty("--drift", `${window.scrollY / 2}px`),
      );
    };
    drift();
    window.addEventListener("scroll", drift, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", drift);
    };
  }, []);

  function goToTop() {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? "instant" : "smooth",
    });
  }

  return (
    <Container tone="light" framed cornered>
      <div ref={layoutRef} className={styles.layout}>
        <h1 ref={titleRef} className={styles.title}>
          {before}{" "}
          <span ref={gapRef} className={styles.gap}>
            {word}
          </span>
          <br />
          {after}
        </h1>
        <p>{line}</p>
        <button
          type="button"
          className={styles.word}
          aria-label={`${word}: back to the top`}
          onClick={goToTop}
        >
          {word}
        </button>
      </div>
    </Container>
  );
}

/**
 * Where an element sits in its page, before any movement: transforms and
 * scrolling leave these numbers alone.
 */
function getOffset(element: HTMLElement, page: Element | null) {
  const offset = sumOffsets(element, page);
  // A page that is not positioned is passed over: take its own offset away.
  if (offset.reachedPage || !(page instanceof HTMLElement)) return offset;
  const pageOffset = sumOffsets(page, null);
  return {
    top: offset.top - pageOffset.top,
    left: offset.left - pageOffset.left,
  };
}

/** Adds up the offsets from an element to a stop, or else to the document. */
function sumOffsets(from: HTMLElement, stop: Element | null) {
  let top = 0;
  let left = 0;
  let current: HTMLElement | null = from;
  while (current && current !== stop) {
    top += current.offsetTop;
    left += current.offsetLeft;
    const parent: Element | null = current.offsetParent;
    current = parent instanceof HTMLElement ? parent : null;
    // Offsets start inside the parent's border.
    if (current && current !== stop) {
      top += current.clientTop;
      left += current.clientLeft;
    }
  }
  return { top, left, reachedPage: stop !== null && current === stop };
}
