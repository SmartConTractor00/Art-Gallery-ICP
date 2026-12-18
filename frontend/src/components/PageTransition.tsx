import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { AnimationEvent, ReactNode } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router";
import type { Location } from "react-router";
import { useSwipe } from "./useSwipe.ts";
import styles from "./PageTransition.module.css";

// A swipe changes the page after this share of the window's width, or sooner
// when it is quick.
const SWIPE_SHARE = 0.3;
const QUICK_SWIPE = { speed: 0.3, distance: 30 };
// Keep equal to --settle-motion in PageTransition.module.css.
const SETTLE_MS = 250;

interface Layer {
  id: number;
  location: Location;
}

interface View {
  current: Layer;
  leaving?: Layer;
  direction: "forward" | "backward";
  /** The page change came from a swipe, so it finishes the finger's movement. */
  swiped?: boolean;
  drag?: Drag;
}

interface Drag {
  /** The page that comes into view. Missing before the first and after the last. */
  neighbour?: Layer;
  side: "left" | "right";
  isSettling?: boolean;
}

interface PageTransitionProps {
  /** Position of a page in the navigation order. */
  getPosition: (pathname: string) => number;
  /** The page at a position in the navigation order, if there is one. */
  getPathAt: (position: number) => string | undefined;
  /** Renders the page that belongs to a location. */
  children: (location: Location) => ReactNode;
}

/**
 * Slides the old page out and the new page in. Going to a later page moves
 * everything to the left, going to an earlier page to the right. On touch
 * screens, pages can also be swiped.
 */
export function PageTransition({
  getPosition,
  getPathAt,
  children,
}: PageTransitionProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const stageRef = useRef<HTMLDivElement>(null);
  const leavingRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>({
    current: { id: 0, location },
    direction: "forward",
  });

  const { current, leaving, direction, swiped, drag } = view;
  if (location.key !== current.location.key) {
    const from = current.location.pathname;
    const to = location.pathname;
    const neighbour = drag?.neighbour;
    const wasSwiped = neighbour?.location.pathname === to;
    setView(
      from === to
        ? { ...view, current: { ...current, location } }
        : {
            current: {
              // Keeping the id keeps the swiped page in place on screen.
              id: wasSwiped ? neighbour.id : current.id + 1,
              location,
            },
            leaving: current,
            direction:
              getPosition(to) >= getPosition(from) ? "forward" : "backward",
            swiped: wasSwiped,
          }
    );
  }

  useScrollPosition((previousScroll) => {
    // The leaving page no longer scrolls, so keep it where the visitor left it.
    leavingRef.current?.style.setProperty("--scrolled", `${previousScroll}px`);
  });

  function handleAnimationEnd(event: AnimationEvent) {
    if (event.target !== event.currentTarget) return;
    moveStage(0);
    setView((latest) => ({ ...latest, leaving: undefined }));
  }

  function moveStage(distance: number) {
    stageRef.current?.style.setProperty("--drag", `${distance}px`);
  }

  function getSwipeTarget(distance: number) {
    const position = getPosition(current.location.pathname);
    return getPathAt(position + (distance < 0 ? 1 : -1));
  }

  const swipeHandlers = useSwipe({
    enabled: !leaving && !drag,
    onDrag(distance) {
      const target = getSwipeTarget(distance);
      // Without a page on that side, the current one only gives way a little.
      moveStage(target ? distance : distance * 0.2);

      const side = distance < 0 ? "right" : "left";
      if (drag?.side === side) return;
      const neighbour = target
        ? { id: current.id + 1, location: createLocation(target) }
        : undefined;
      setView((latest) => ({ ...latest, drag: { side, neighbour } }));
    },
    onRelease(distance, speed) {
      const target = getSwipeTarget(distance);
      const isFar = Math.abs(distance) > window.innerWidth * SWIPE_SHARE;
      const isQuick =
        speed > QUICK_SWIPE.speed && Math.abs(distance) > QUICK_SWIPE.distance;
      if (target && (isFar || isQuick)) {
        navigate(target);
        return;
      }

      moveStage(0);
      setView((latest) => ({
        ...latest,
        drag: latest.drag && { ...latest.drag, isSettling: true },
      }));
      setTimeout(
        () => setView((latest) => ({ ...latest, drag: undefined })),
        SETTLE_MS
      );
    },
  });

  const layers = [leaving, current, drag?.neighbour].filter(
    (layer) => layer !== undefined
  );

  function getLayerClasses(layer: Layer) {
    const classes = [styles.layer];
    if (layer === leaving) classes.push(styles.leaving);
    if (layer === current && leaving) classes.push(styles.entering);
    if (leaving) classes.push(styles[direction]);
    if (leaving && swiped) classes.push(styles.swiped);
    if (drag) classes.push(styles.dragged);
    if (drag?.isSettling) classes.push(styles.settling);
    if (layer === drag?.neighbour) {
      classes.push(styles.neighbour, styles[drag.side]);
    }
    return classes.join(" ");
  }

  return (
    <div ref={stageRef} className={styles.stage} {...swipeHandlers}>
      {layers.map((layer) => {
        const isLeaving = layer === leaving;
        return (
          <div
            key={layer.id}
            ref={isLeaving ? leavingRef : undefined}
            className={getLayerClasses(layer)}
            inert={layer !== current}
            onAnimationEnd={isLeaving ? handleAnimationEnd : undefined}
          >
            {children(layer.location)}
          </div>
        );
      })}
    </div>
  );
}

function createLocation(pathname: string): Location {
  return { pathname, search: "", hash: "", state: null, key: pathname };
}

const SCROLL_STORAGE = "scroll-positions";

function loadScrollPositions() {
  try {
    const saved = sessionStorage.getItem(SCROLL_STORAGE);
    return new Map<string, number>(saved ? JSON.parse(saved) : []);
  } catch {
    return new Map<string, number>();
  }
}

function storeScrollPositions(positions: Map<string, number>) {
  try {
    sessionStorage.setItem(SCROLL_STORAGE, JSON.stringify([...positions]));
  } catch {
    // Without storage, reloading starts at the top.
  }
}

/**
 * New pages start at the top; back, forward and reload return to the old
 * position. The browser's own restoration runs before the page exists, or
 * moves it while it still slides.
 */
function useScrollPosition(onNavigate: (previousScroll: number) => void) {
  const location = useLocation();
  const entry = `${location.key} ${location.pathname}`;
  const navigationType = useNavigationType();
  const [positions] = useState(loadScrollPositions);
  const activeEntry = useRef<string>(null);

  useLayoutEffect(() => {
    if (activeEntry.current === entry) return;
    if (activeEntry.current !== null) {
      onNavigate(positions.get(activeEntry.current) ?? 0);
    }
    activeEntry.current = entry;
    // The first page after loading also counts as "POP".
    const isReturning = navigationType === "POP";
    window.scrollTo(0, isReturning ? (positions.get(entry) ?? 0) : 0);
  });

  useEffect(() => {
    const save = () => {
      if (activeEntry.current) positions.set(activeEntry.current, window.scrollY);
    };
    const store = () => storeScrollPositions(positions);

    history.scrollRestoration = "manual";
    window.addEventListener("scroll", save, { passive: true });
    window.addEventListener("pagehide", store);
    return () => {
      window.removeEventListener("scroll", save);
      window.removeEventListener("pagehide", store);
    };
  }, [positions]);
}
