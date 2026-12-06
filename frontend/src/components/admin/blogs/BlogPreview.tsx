"use client";

import React from "react";
import RichTextContent from "@/components/public/RichTextContent";
import { formatFullDate } from "@/lib/date-format";

interface BlogPreviewProps {
  title: string;
  title_en: string;
  content: string;
  content_en: string;
  activeTab: "id" | "en";
  setActiveTab: (tab: "id" | "en") => void;
  setIsPreviewMode: (val: boolean) => void;
  handleSubmit: (e: React.FormEvent) => void;
  isSaving: boolean;
}

export default function BlogPreview({
  title,
  title_en,
  content,
  content_en,
  activeTab,
  setActiveTab,
  setIsPreviewMode,
  handleSubmit,
  isSaving,
}: BlogPreviewProps) {
  const displayTitle = activeTab === "id" ? title || "Untitled Blog" : title_en || "Untitled Blog (EN)";
  const rawDisplayContent = activeTab === "id" ? content : content_en;

  const plainText = (rawDisplayContent || "").replace(/<[^>]*>/g, " ").trim();
  const wordCount = plainText ? plainText.split(/\s+/).length : 0;
  const estimatedReadTime = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <div className="bg-white border-4 border-black p-6 md:p-12 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-8">
      <div className="flex gap-4 border-b-4 border-black pb-2 mb-4">
        <button
          type="button"
          onClick={() => setActiveTab("id")}
          className={`${
            activeTab === "id" ? "bg-black text-white" : "bg-gray-200 text-black"
          } px-4 py-2 font-bold font-mono border-2 border-black transition-colors`}>
          Bahasa Indonesia
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("en")}
          className={`${
            activeTab === "en" ? "bg-black text-white" : "bg-gray-200 text-black"
          } px-4 py-2 font-bold font-mono border-2 border-black transition-colors`}>
          English
        </button>
      </div>

      {/* Single Source of Truth preview — matches /blogs/[slug] (SingleBlogClient) pixel-for-pixel */}
      <div className="public-theme rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-black text-neutral-800 dark:text-neutral-300 px-6 py-10 md:py-14 transition-colors">
        <div className="w-full max-w-[560px] mx-auto">
          <article className="relative">
            <header className="mb-12">
              <h1 className="text-4xl font-medium leading-none mb-3 text-black dark:text-white">
                {displayTitle}
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-sm text-neutral-500 dark:text-neutral-500">
                <span>{formatFullDate(new Date().toISOString())}</span>
                <span>•</span>
                <span>{estimatedReadTime} min</span>
              </div>
            </header>

            <RichTextContent
              html={rawDisplayContent}
              variant="article"
              tightHeadingGap
              enableInlineCode
              enableCodeHighlight
            />
          </article>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-8 border-t-4 border-black mt-12">
        <button
          type="button"
          onClick={() => setIsPreviewMode(false)}
          className="bg-gray-200 text-black px-8 py-3 font-black tracking-widest uppercase border-4 border-black hover:bg-black hover:text-white transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
          Back to Edit
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSaving}
          className="bg-black text-white px-8 py-3 font-black tracking-widest uppercase border-4 border-black hover:bg-white hover:text-black transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] disabled:opacity-50 disabled:cursor-not-allowed">
          {isSaving ? "Saving..." : "Save Blog"}
        </button>
      </div>

      {/* Floating Language Toggle Button */}
      <button
        type="button"
        onClick={() => setActiveTab(activeTab === "id" ? "en" : "id")}
        className="fixed bottom-8 right-8 z-50 flex items-center justify-center w-16 h-16 bg-black text-white rounded-full border-4 border-black shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] hover:scale-110 active:scale-95 transition-all group"
        title="Switch Language"
      >
        <span className="font-black font-mono text-xl uppercase">{activeTab}</span>

        {/* Tooltip */}
        <span className="absolute -top-10 right-0 bg-black text-white text-xs px-2 py-1 font-mono font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          Switch to {activeTab === "id" ? "English" : "Indonesia"}
        </span>
      </button>
    </div>
  );
}
