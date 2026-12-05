"use client";

import { useState, useEffect, useLayoutEffect } from "react";
import NProgress from "nprogress";
import gsap from "gsap";
import GalleryViewControls from "./GalleryViewControls";
import ImageLightbox from "@/components/global/ImageLightbox";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export interface GalleryMediaItem {
  id: string | number;
  image_url: string;
  title?: string;
}

interface MediaGalleryClientProps {
  initialItems: GalleryMediaItem[];
  storageKey: string;
  emptyTitle: string;
  emptyText: string;
  footerText: string;
  altFallback: string;
  lightboxAlt: string;
  itemClassName: string;
}

export default function MediaGalleryClient({
  initialItems,
  storageKey,
  emptyTitle,
  emptyText,
  footerText,
  altFallback,
  lightboxAlt,
  itemClassName,
}: MediaGalleryClientProps) {
  const [items] = useState<GalleryMediaItem[]>(initialItems);
  const [isSquareGrid, setIsSquareGrid] = useState<boolean>(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Restore saved view mode before paint (avoids SSR hydration mismatch & visual flicker)
  useIsomorphicLayoutEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved !== null) {
        setIsSquareGrid(saved === "square");
      }
    } catch {
      // Fallback if localStorage is disabled
    }
  }, [storageKey]);

  const handleToggleView = (val: boolean) => {
    setIsSquareGrid(val);
    try {
      localStorage.setItem(storageKey, val ? "square" : "masonry");
    } catch {
      // Fallback if localStorage is disabled
    }
  };

  useEffect(() => {
    NProgress.done();
  }, []);

  useEffect(() => {
    if (items.length > 0) {
      const timer = setTimeout(() => {
        gsap.fromTo(
          ".controls-container",
          { y: -10, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.5, ease: "power2.out" },
        );
        gsap.fromTo(
          `.${itemClassName}, .thank-you-msg`,
          { y: 20, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.5,
            ease: "power2.out",
            stagger: 0.05,
            clearProps: "all",
          },
        );
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [items.length, itemClassName]);

  if (items.length === 0) {
    return (
      <section className="flex-grow flex justify-center px-6 w-full font-sans text-black dark:text-white -mt-8 md:-mt-2 pt-16 md:pt-24 pb-8 md:pb-12">
        <div className="w-full max-w-[560px] flex flex-col mx-auto mt-4 md:mt-10 text-left">
          <div className="mb-6 md:mb-10">
            <h1 className="text-[24px] font-normal leading-snug tracking-tight text-black dark:text-white">
              {emptyTitle}
            </h1>
          </div>
          <p className="text-[16px] leading-[24px] font-normal text-[#404040] dark:text-[#a3a3a3]">
            {emptyText}
          </p>
        </div>
      </section>
    );
  }

  return (
    <div className="pt-20 md:pt-32 pb-16 flex-grow">
      <div className="max-w-7xl mx-auto px-4 pb-4 md:px-16 lg:px-7">
        <GalleryViewControls isSquareGrid={isSquareGrid} onToggle={handleToggleView} />
      </div>

      <div className={`max-w-7xl mx-auto ${isSquareGrid ? "px-4 md:px-8 lg:px-8" : "px-8 md:px-16 lg:px-16"}`}>
        {items.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {items.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedImage(item.image_url)}
                className={`${itemClassName} bg-white dark:bg-black flex items-center justify-center ${
                  isSquareGrid ? "aspect-square overflow-hidden" : ""
                }`}
                style={{ opacity: 0, visibility: "hidden" }}>
                <img
                  src={item.image_url}
                  alt={item.title || altFallback}
                  loading="lazy"
                  className={`w-full ${isSquareGrid ? "h-full object-cover" : "h-auto"}`}
                />
              </div>
            ))}
          </div>
        )}

        {items.length > 0 && (
          <div
            className="thank-you-msg max-w-[650px] mx-auto mt-16 text-center text-neutral-500 dark:text-neutral-400 font-sans text-sm tracking-wide"
            style={{ opacity: 0, visibility: "hidden" }}>
            {footerText}
          </div>
        )}
      </div>

      <ImageLightbox src={selectedImage} alt={lightboxAlt} onClose={() => setSelectedImage(null)} />
    </div>
  );
}
