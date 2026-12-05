"use client";

import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import NProgress from "nprogress";
import { Blog } from "@/types";
import TableOfContents from "@/components/global/TableOfContents";
import CdBackLink from "@/components/global/CdBackLink";
import ImageLightbox from "@/components/global/ImageLightbox";
import RichTextContent from "@/components/public/RichTextContent";
import { useTableOfContents } from "@/hooks/useTableOfContents";

interface SingleBlogClientProps {
  initialBlog: Blog;
  initialLang: string;
}

export default function SingleBlogClient({ initialBlog, initialLang }: SingleBlogClientProps) {
  const [blog] = useState<Blog>(initialBlog);
  const [currentLang, setCurrentLang] = useState(initialLang);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const articleRef = useRef<HTMLElement>(null);
  const { toc, showToc, onMouseEnter, onMouseLeave, scrollToHeading, handleTocExtracted } =
    useTableOfContents(articleRef);

  useEffect(() => {
    NProgress.done();
  }, []);

  // Sync language preference from localStorage before paint (set by AllBlogsClient toggle)
  useLayoutEffect(() => {
    const savedLang = localStorage.getItem("blogLang");
    if (savedLang) {
      setCurrentLang(savedLang);
    }
  }, []);

  const handleImageClick = useCallback((url: string) => {
    setSelectedImage(url);
  }, []);

  const closeModal = useCallback(() => setSelectedImage(null), []);

  return (
    <div className="flex-grow w-full flex justify-center px-6 -mt-8 md:-mt-2 pt-16 md:pt-24 pb-8 md:pb-12 bg-white dark:bg-black text-neutral-800 dark:text-neutral-300">
      {/* Desktop ToC Sidebar */}
      <TableOfContents
        toc={toc}
        show={showToc}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        onScrollToHeading={scrollToHeading}
      />

      <div className="w-full max-w-[560px] mx-auto">
        <article
          ref={articleRef}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
          className="relative mt-4 md:mt-10">
          {/* Header */}
          <header className="mb-12">
            <h1 className="text-4xl font-medium leading-none mb-3 text-black dark:text-white">
              {currentLang === "en" ? blog.title_en || blog.title : blog.title}
            </h1>

            <div className="flex flex-wrap items-center gap-2 text-sm text-neutral-500 dark:text-neutral-500">
              <span>
                {new Date(blog.created_at).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
              <span>•</span>
              <span>{blog.read_time} min</span>
            </div>
          </header>

          {/* Content (Tiptap HTML) */}
          <RichTextContent
            html={currentLang === "en" ? blog.content_en || blog.content : blog.content}
            variant="article"
            tightHeadingGap
            enableHeadingToc
            enableInlineCode
            enableStaggerAnimate
            enableCodeHighlight
            onTocExtracted={handleTocExtracted}
            onImageClick={handleImageClick}
          />

          {/* Back Button at bottom */}
          <CdBackLink href="/blogs" className="mt-16" />
        </article>
      </div>

      {/* Modal Image Zoom */}
      <ImageLightbox src={selectedImage} alt="Enlarged Blog Image" onClose={closeModal} />
    </div>
  );
}
