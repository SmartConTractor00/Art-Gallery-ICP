import { useRef } from "react";
import type { PointerEvent } from "react";

// Movement before a touch counts as a swipe, so taps still work.
const START_DISTANCE = 10;

interface SwipeOptions {
  enabled: boolean;
  onDrag: (distance: number) => void;
  /** Speed is in pixels per millisecond. A cancelled swipe reports zeros. */
  onRelease: (distance: number, speed: number) => void;
}

/** Horizontal finger swipes. The browser keeps handling vertical scrolling. */
export function useSwipe({ enabled, onDrag, onRelease }: SwipeOptions) {
  const touch = useRef<{
    id: number;
    x: number;
    y: number;
    time: number;
    isSwipe: boolean;
  }>(null);

  function getDistance(event: PointerEvent, startX: number) {
    const moved = event.clientX - startX;
    const usable = Math.max(0, Math.abs(moved) - START_DISTANCE);
    return Math.sign(moved) * usable;
  }

  return {
    onPointerDown(event: PointerEvent) {
      if (!event.isPrimary) return;
      touch.current =
        enabled && event.pointerType === "touch"
          ? {
              id: event.pointerId,
              x: event.clientX,
              y: event.clientY,
              time: event.timeStamp,
              isSwipe: false,
            }
          : null;
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const start = touch.current;
      if (start?.id !== event.pointerId) return;

      if (!start.isSwipe) {
        const x = Math.abs(event.clientX - start.x);
        const y = Math.abs(event.clientY - start.y);
        if (Math.max(x, y) < START_DISTANCE) return;
        if (y >= x) {
          touch.current = null;
          return;
        }
        start.isSwipe = true;
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      onDrag(getDistance(event, start.x));
    },
    onPointerUp(event: PointerEvent) {
      const start = touch.current;
      if (start?.id !== event.pointerId) return;
      touch.current = null;
      if (!start.isSwipe) return;
      const distance = getDistance(event, start.x);
      const duration = Math.max(1, event.timeStamp - start.time);
      onRelease(distance, Math.abs(distance) / duration);
    },
    onPointerCancel(event: PointerEvent) {
      const start = touch.current;
      if (start?.id !== event.pointerId) return;
      touch.current = null;
      if (start.isSwipe) onRelease(0, 0);
    },
  };
}
