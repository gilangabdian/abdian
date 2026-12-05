"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import NProgress from "nprogress";
import { Profile } from "@/types";
import TableOfContents from "@/components/global/TableOfContents";
import ImageLightbox from "@/components/global/ImageLightbox";
import RichTextContent from "@/components/public/RichTextContent";
import { useTableOfContents } from "@/hooks/useTableOfContents";

interface AboutClientProps {
  initialProfile: Profile | null;
  aboutContent: string | null;
  aboutUpdatedAt: string | null;
}

/**
 * Injects a spacer after the very first heading (h1-h3) to preserve
 * the generous spacing before the first paragraph of content.
 */
function injectFirstHeadingSpacing(html: string): string {
  if (!html) return html;

  const headingMatch = html.match(/<\/(h[1-3])>/i);
  if (headingMatch && headingMatch.index !== undefined) {
    const closeTagEnd = headingMatch.index + headingMatch[0].length;
    const spacerHtml = `<div class="h-8" aria-hidden="true"></div>`;
    return html.slice(0, closeTagEnd) + spacerHtml + html.slice(closeTagEnd);
  }

  return html;
}

export default function AboutClient({ aboutContent }: AboutClientProps) {
  const [imageZoom, setImageZoom] = useState<string | null>(null);
  const contentContainerRef = useRef<HTMLDivElement>(null);
  const { toc, showToc, onMouseEnter, onMouseLeave, scrollToHeading, handleTocExtracted } =
    useTableOfContents(contentContainerRef);

  useEffect(() => {
    NProgress.done();
  }, []);

  const handleImageClick = useCallback((url: string) => {
    setImageZoom(url);
  }, []);

  const preparedHtml = useMemo(
    () => (aboutContent ? injectFirstHeadingSpacing(aboutContent) : ""),
    [aboutContent],
  );

  return (
    <div className="min-h-screen">
      <ImageLightbox src={imageZoom} alt="Zoomed content" onClose={() => setImageZoom(null)} />

      {/* ToC Sidebar — Hover reveal, same as blog */}
      <TableOfContents
        toc={toc}
        show={showToc}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        onScrollToHeading={scrollToHeading}
      />

      <section className="-mt-12 md:-mt-2 min-h-screen flex justify-center py-24 px-6 font-sans text-black dark:text-white">
        <div className="container max-w-[560px] w-full flex flex-col space-y-12 mt-10 mx-auto">
          {/* About Section */}
          <div
            ref={contentContainerRef}
            className="flex flex-col space-y-4"
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}>
            {aboutContent ? (
              <RichTextContent
                html={preparedHtml}
                variant="article"
                enableHeadingToc
                enableStaggerAnimate
                onTocExtracted={handleTocExtracted}
                onImageClick={handleImageClick}
              />
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}
