"use client";

import { createPortal } from "react-dom";

interface ImageLightboxProps {
  src: string | null;
  alt?: string;
  onClose: () => void;
}

export default function ImageLightbox({ src, alt = "Enlarged Image", onClose }: ImageLightboxProps) {
  if (!src || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm"
      onClick={onClose}>
      <img src={src} className="w-full h-full object-contain" alt={alt} />
    </div>,
    document.body,
  );
}
