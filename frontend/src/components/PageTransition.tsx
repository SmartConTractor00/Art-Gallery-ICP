import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { AnimationEvent, ReactNode } from "react";
import { useLocation, useNavigationType } from "react-router";
import type { Location } from "react-router";
import styles from "./PageTransition.module.css";

interface Layer {
  id: number;
  location: Location;
}

interface View {
  current: Layer;
  leaving?: Layer;
  direction: "forward" | "backward";
}

interface PageTransitionProps {
  /** Position of a page in the navigation order. */
  getPosition: (pathname: string) => number;
  /** Renders the page that belongs to a location. */
  children: (location: Location) => ReactNode;
}

/**
 * Slides the old page out and the new page in. Going to a later page moves
 * everything to the left, going to an earlier page to the right.
 */
export function PageTransition({ getPosition, children }: PageTransitionProps) {
  const location = useLocation();
  const leavingRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>({
    current: { id: 0, location },
    direction: "forward",
  });

  const { current } = view;
  if (location.key !== current.location.key) {
    const from = current.location.pathname;
    const to = location.pathname;
    setView(
      from === to
        ? { ...view, current: { ...current, location } }
        : {
            current: { id: current.id + 1, location },
            leaving: current,
            direction:
              getPosition(to) >= getPosition(from) ? "forward" : "backward",
          }
    );
  }

  useScrollPosition((previousScroll) => {
    // The leaving page no longer scrolls, so keep it where the visitor left it.
    leavingRef.current?.style.setProperty("--scrolled", `${previousScroll}px`);
  });

  function handleAnimationEnd(event: AnimationEvent) {
    if (event.target !== event.currentTarget) return;
    setView((latest) => ({ ...latest, leaving: undefined }));
  }

  const { leaving, direction } = view;
  const layers = leaving ? [leaving, current] : [current];

  return (
    <>
      {layers.map((layer) => {
        const isLeaving = layer === leaving;
        const motion = isLeaving ? styles.leaving : leaving && styles.entering;
        return (
          <div
            key={layer.id}
            ref={isLeaving ? leavingRef : undefined}
            className={[styles.layer, motion, styles[direction]]
              .filter(Boolean)
              .join(" ")}
            inert={isLeaving}
            onAnimationEnd={isLeaving ? handleAnimationEnd : undefined}
          >
            {children(layer.location)}
          </div>
        );
      })}
    </>
  );
}

/**
 * New pages start at the top; back and forward return to the old position.
 * The browser's own restoration would move the page while it still slides.
 */
function useScrollPosition(onNavigate: (previousScroll: number) => void) {
  const { key } = useLocation();
  const navigationType = useNavigationType();
  const positions = useRef(new Map<string, number>());
  const activeKey = useRef(key);

  useEffect(() => {
    const saved = positions.current;
    const save = () => saved.set(activeKey.current, window.scrollY);
    const takeOver = () => {
      history.scrollRestoration = "manual";
    };
    // Reloading the page still uses the browser's restoration.
    const handBack = () => {
      history.scrollRestoration = "auto";
    };

    takeOver();
    window.addEventListener("scroll", save, { passive: true });
    window.addEventListener("pageshow", takeOver);
    window.addEventListener("pagehide", handBack);
    return () => {
      handBack();
      window.removeEventListener("scroll", save);
      window.removeEventListener("pageshow", takeOver);
      window.removeEventListener("pagehide", handBack);
    };
  }, []);

  useLayoutEffect(() => {
    if (activeKey.current === key) return;
    onNavigate(positions.current.get(activeKey.current) ?? 0);
    activeKey.current = key;
    const isReturning = navigationType === "POP";
    window.scrollTo(0, isReturning ? (positions.current.get(key) ?? 0) : 0);
  });
}
