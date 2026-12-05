"use client";

import { useState, useRef, useCallback, useEffect, type RefObject } from "react";
import type { TocItem } from "@/lib/heading-utils";

export function useTableOfContents(hoverContainerRef?: RefObject<HTMLElement | null>) {
  const [toc, setToc] = useState<TocItem[]>([]);
  const [showToc, setShowToc] = useState(false);
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (hoverContainerRef?.current && hoverContainerRef.current.matches(":hover")) {
      setShowToc(true);
    }
    return () => {
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    };
  }, [hoverContainerRef]);

  const onMouseEnter = useCallback(() => {
    if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    setShowToc(true);
  }, []);

  const onMouseLeave = useCallback(() => {
    hideTimeoutRef.current = setTimeout(() => {
      setShowToc(false);
    }, 150);
  }, []);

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
