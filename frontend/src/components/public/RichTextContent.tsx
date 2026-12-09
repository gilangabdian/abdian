"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { injectHeadingIds, type TocItem } from "@/lib/heading-utils";
import { formatInlineCode } from "@/lib/inline-code-utils";
import { formatGithubLinksHtml } from "@/lib/github-link-formatter";

export interface RichTextContentProps {
  html: string;
  variant?: "article" | "compact";
  tightHeadingGap?: boolean;
  enableHeadingToc?: boolean;
  enableInlineCode?: boolean;
  enableStaggerAnimate?: boolean;
  enableCodeHighlight?: boolean;
  onTocExtracted?: (toc: TocItem[]) => void;
  onImageClick?: (url: string) => void;
  className?: string;
}

const VARIANT_CLASSES: Record<"article" | "compact", string> = {
  compact:
    "tiptap-prose tiptap-prose--compact prose prose-neutral dark:prose-invert prose-sm md:prose-base max-w-none text-left prose-headings:font-black prose-headings:text-black dark:prose-headings:text-white prose-img:rounded-lg [&_div.callout]:flex [&_div.callout]:my-4 [&_div.callout]:items-start [&_div.callout]:border-l-0 [&_div.callout]:border-neutral-300 [&_div.callout]:dark:border-neutral-700 [&_div.callout]:relative [&_div.callout]:pl-4 [&_div.callout]:py-1 [&_div.callout]:text-xs [&_div.callout]:md:text-sm [&_div.callout]:text-neutral-400 [&_div.callout]:dark:text-neutral-500 [&_div.callout]:not-italic",
  article:
    "tiptap-prose tiptap-prose--article prose prose-neutral dark:prose-invert prose-lg max-w-none prose-headings:font-black prose-headings:text-black dark:prose-headings:text-white prose-img:rounded-lg [&_div.callout]:flex [&_div.callout]:my-6 [&_div.callout]:items-start [&_div.callout]:border-l-0 [&_div.callout]:border-neutral-300 [&_div.callout]:dark:border-neutral-700 [&_div.callout]:relative [&_div.callout]:pl-6 [&_div.callout]:py-1 [&_div.callout]:text-sm [&_div.callout]:md:text-base [&_div.callout]:text-neutral-400 [&_div.callout]:dark:text-neutral-500 [&_div.callout]:not-italic",
};

const RichTextContent = React.memo(
  ({
    html,
    variant = "article",
    tightHeadingGap = false,
    enableHeadingToc = false,
    enableInlineCode = false,
    enableStaggerAnimate = false,
    enableCodeHighlight = false,
    onTocExtracted,
    onImageClick,
    className = "",
  }: RichTextContentProps) => {
    const contentRef = useRef<HTMLDivElement>(null);

    const { processedHtml, toc } = useMemo(() => {
      let currentHtml = html || "";
      let extractedToc: TocItem[] = [];

      if (enableHeadingToc) {
        const result = injectHeadingIds(currentHtml);
        currentHtml = result.processedHtml;
        extractedToc = result.toc;
      }

      if (enableInlineCode) {
        currentHtml = formatInlineCode(currentHtml);
      }

      currentHtml = formatGithubLinksHtml(currentHtml);

      return { processedHtml: currentHtml, toc: extractedToc };
    }, [html, enableHeadingToc, enableInlineCode]);

    useEffect(() => {
      if (enableHeadingToc && onTocExtracted) {
        onTocExtracted(toc);
      }
    }, [enableHeadingToc, onTocExtracted, toc]);

    useEffect(() => {
      const container = contentRef.current;
      if (!container) return;

      if (enableStaggerAnimate) {
        const elements = container.querySelectorAll("p, h2, h3");
        elements.forEach((el, index) => {
          el.setAttribute("data-animate", "true");
          (el as HTMLElement).style.setProperty("--stagger", String(index + 1));
        });
      }

      if (!enableCodeHighlight) return;

      let cancelled = false;
      const t = setTimeout(async () => {
        if (cancelled || !contentRef.current) return;
        const codeBlocks = contentRef.current.querySelectorAll("pre code");
        if (codeBlocks.length === 0) return;

        const [{ default: hljs }] = await Promise.all([
          import("highlight.js"),
          import("highlight.js/styles/night-owl.css"),
        ]);
        if (cancelled) return;

        hljs.configure({ ignoreUnescapedHTML: true });
        codeBlocks.forEach((block) => {
          block.removeAttribute("data-highlighted");
          hljs.highlightElement(block as HTMLElement);
        });
      }, 10);

      return () => {
        cancelled = true;
        clearTimeout(t);
      };
    }, [processedHtml, enableStaggerAnimate, enableCodeHighlight]);

    const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
      if (!onImageClick) return;
      const target = e.target as HTMLElement;
      if (target.closest('a[data-github-formatted="true"]')) return;
      if (target.tagName === "IMG") {
        const src = (target as HTMLImageElement).src;
        if (src) onImageClick(src);
      }
    };

    const composedClassName = [
      VARIANT_CLASSES[variant],
      tightHeadingGap ? "tiptap-prose--tight-heading-gap" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div
        ref={contentRef}
        suppressHydrationWarning={true}
        className={composedClassName}
        dangerouslySetInnerHTML={{ __html: processedHtml }}
        onClick={onImageClick ? handleClick : undefined}
      />
    );
  },
);

RichTextContent.displayName = "RichTextContent";

export default RichTextContent;
