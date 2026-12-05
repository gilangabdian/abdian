"use client";

import React, { useState, useEffect, useLayoutEffect, useCallback } from "react";
import NProgress from "nprogress";
import { Blog } from "@/types";
import ImageLightbox from "@/components/global/ImageLightbox";
import RichTextContent from "@/components/public/RichTextContent";
import { formatDateParts } from "@/lib/date-format";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface NotesClientProps {
  initialNotes: Blog[];
}

export default function NotesClient({ initialNotes }: NotesClientProps) {
  const [notes] = useState<Blog[]>(initialNotes);
  const [currentLang, setCurrentLang] = useState("id");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useIsomorphicLayoutEffect(() => {
    const savedLang = localStorage.getItem("blogLang");
    if (savedLang && savedLang !== currentLang) {
      setCurrentLang(savedLang);
    }
  }, []);

  useEffect(() => {
    NProgress.done();
  }, []);

  const handleImageClick = useCallback((src: string) => {
    setSelectedImage(src);
  }, []);

  const updateLang = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newLang = e.target.checked ? "en" : "id";
    setCurrentLang(newLang);
    localStorage.setItem("blogLang", newLang);
    document.cookie = `blogLang=${newLang}; path=/; max-age=31536000; SameSite=Lax`;
  };

  const formatDate = (dateString: string) => formatDateParts(dateString);

  return (
    <div className="pt-24 md:pt-40 pb-16 min-h-screen flex flex-col items-center">
      <div className="w-full max-w-3xl px-6 md:px-8">
        <h1 className="text-3xl font-bold tracking-wide text-black dark:text-white block md:hidden mb-10 -mt-6 text-center">
          Notes
        </h1>
        {notes.length === 0 && <div className="text-center text-neutral-500 py-12">no notes yet!</div>}

        {notes.length > 0 && (
          <div className="w-full flex flex-col relative">
            {/* Language Toggle */}
            <div className="mb-10 flex items-center justify-start z-20">
              <label className="flex items-center gap-2 text-sm text-black/30 dark:text-white/30">
                <input
                  type="checkbox"
                  checked={currentLang === "en"}
                  onChange={updateLang}
                  className="w-[13px] h-[13px] appearance-none border-[1.4px] border-black/30 dark:border-white/30 rounded-[1px] bg-transparent flex items-center justify-center checked:before:content-[''] checked:before:w-[4px] checked:before:h-[6.5px] checked:before:border-r-[1.4px] checked:before:border-b-[1.4px] checked:before:border-black/30 dark:checked:before:border-white/30 checked:before:rotate-45 checked:before:-mt-[1px]"
                />
                <span>Read in English</span>
              </label>
            </div>

            <div className="flex flex-col gap-16 md:gap-24">
              {notes.map((note, index) => {
                const { day, month, year } = formatDate(note.created_at);
                const content = currentLang === "en" ? note.content_en || note.content : note.content;

                return (
                  <div
                    key={note.id}
                    data-animate
                    style={{ "--stagger": index } as React.CSSProperties}
                    className="flex flex-col md:flex-row items-start gap-4 md:gap-12">
                    {/* Left Date Rail */}
                    <div className="flex-shrink-0 md:w-24 text-neutral-500 dark:text-neutral-500 text-sm leading-tight pt-1">
                      <div className="flex md:flex-col gap-2 md:gap-0">
                        <span>
                          {day} {month}
                        </span>
                        <span>{year}</span>
                      </div>
                    </div>

                    {/* Note Content */}
                    <RichTextContent
                      html={content}
                      variant="article"
                      tightHeadingGap
                      enableCodeHighlight
                      onImageClick={handleImageClick}
                      className="flex-grow min-w-0 w-full"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <ImageLightbox src={selectedImage} alt="Enlarged Note Image" onClose={() => setSelectedImage(null)} />
    </div>
  );
}
