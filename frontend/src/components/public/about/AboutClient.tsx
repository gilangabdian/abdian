"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import NProgress from "nprogress";
import { Profile } from "@/types";
import TableOfContents from "@/components/global/TableOfContents";
import ImageLightbox from "@/components/global/ImageLightbox";
import RichTextContent from "@/components/public/RichTextContent";
import { useTableOfContents } from "@/hooks/useTableOfContents";
import { injectFirstHeadingSpacing } from "@/lib/heading-utils";

interface AboutClientProps {
  initialProfile: Profile | null;
  aboutContent: string | null;
  aboutUpdatedAt: string | null;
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
