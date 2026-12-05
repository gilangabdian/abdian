"use client";

import { useState, useRef, useCallback, useEffect, type RefObject } from "react";
import type { TocItem } from "@/lib/heading-utils";
import { getLastPointerPosition } from "@/lib/pointer-tracker";

const DESKTOP_BREAKPOINT = 1024; // Tailwind lg breakpoint

function isPointerInTocZone(x: number, y: number, rect: DOMRect): boolean {
  // Never show above the blog/about title top edge
  if (y < rect.top) return false;

  // Full left zone (from left edge of screen to left edge of content, down to bottom of screen)
  if (x >= 0 && x <= rect.left) {
    return true;
  }

  // Content zone (from title top down to bottom of content including > cd . .)
  if (x >= rect.left && x <= rect.right && y <= rect.bottom) {
    return true;
  }

  return false;
}

export function useTableOfContents(hoverContainerRef?: RefObject<HTMLElement | null>) {
  const [toc, setToc] = useState<TocItem[]>([]);
  const [showToc, setShowToc] = useState(false);
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const revealToc = useCallback(() => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
    setShowToc(true);
  }, []);

  const scheduleHideToc = useCallback(() => {
    if (hideTimeoutRef.current) return;
    hideTimeoutRef.current = setTimeout(() => {
      hideTimeoutRef.current = null;
      setShowToc(false);
    }, 150);
  }, []);

  const evaluatePosition = useCallback(
    (x: number, y: number) => {
      if (typeof window === "undefined" || window.innerWidth < DESKTOP_BREAKPOINT) return;
      const container = hoverContainerRef?.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      if (isPointerInTocZone(x, y, rect)) {
        revealToc();
      } else {
        scheduleHideToc();
      }
    },
    [hoverContainerRef, revealToc, scheduleHideToc],
  );

  // Immediately evaluate cursor position on mount & once ToC items are extracted
  // (handles clicking a blog from /blogs without moving the cursor)
  useEffect(() => {
    if (toc.length === 0) return;

    const rafId = window.requestAnimationFrame(() => {
      const pos = getLastPointerPosition();
      if (pos) {
        evaluatePosition(pos.x, pos.y);
      } else if (hoverContainerRef?.current?.matches(":hover")) {
        revealToc();
      }
    });

    const handleMouseMove = (e: MouseEvent) => {
      evaluatePosition(e.clientX, e.clientY);
    };

    const handleScroll = () => {
      const pos = getLastPointerPosition();
      if (pos) {
        evaluatePosition(pos.x, pos.y);
      }
    };

    const handleDocumentMouseLeave = () => {
      scheduleHideToc();
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("mouseleave", handleDocumentMouseLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mouseleave", handleDocumentMouseLeave);
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
        hideTimeoutRef.current = null;
      }
    };
  }, [toc.length, hoverContainerRef, evaluatePosition, revealToc, scheduleHideToc]);

  const onMouseEnter = useCallback(() => {
    revealToc();
  }, [revealToc]);

  const onMouseLeave = useCallback(() => {
    scheduleHideToc();
  }, [scheduleHideToc]);

  const scrollToHeading = useCallback((e: React.MouseEvent, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  }, []);

  const handleTocExtracted = useCallback((items: TocItem[]) => {
    setToc(items);
  }, []);

  return {
    toc,
    showToc,
    onMouseEnter,
    onMouseLeave,
    scrollToHeading,
    handleTocExtracted,
  };
}
