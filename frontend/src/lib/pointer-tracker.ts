export interface PointerPosition {
  x: number;
  y: number;
}

let lastPointerPosition: PointerPosition | null = null;
let isInitialized = false;

/**
 * Tracks the latest viewport pointer coordinates using passive listeners
 * without triggering any React re-renders. Used so route-mounted components
 * (like TableOfContents on /blogs/[slug]) can immediately know whether the
 * cursor is already hovering over the content zone after clicking a link.
 */
export function initPointerTracker(): void {
  if (typeof window === "undefined" || isInitialized) return;
  isInitialized = true;

  const updatePosition = (e: PointerEvent | MouseEvent) => {
    lastPointerPosition = { x: e.clientX, y: e.clientY };
  };

  const clearPosition = () => {
    lastPointerPosition = null;
  };

  window.addEventListener("pointermove", updatePosition, { passive: true });
  window.addEventListener("pointerdown", updatePosition, { passive: true });
  document.addEventListener("mouseleave", clearPosition, { passive: true });
}

export function getLastPointerPosition(): PointerPosition | null {
  return lastPointerPosition;
}
