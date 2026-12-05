import { Metadata } from "next";
import Script from "next/script";
import { getAllPhotos } from "@/lib/api/photo";
import MediaGalleryClient from "@/components/public/gallery/MediaGalleryClient";
import { SITE_URL } from "@/config/site";

export const metadata: Metadata = {
  title: "Photos",
  description: "My personal photos collection.",
};

export default async function PhotosPage() {
  const photos = await getAllPhotos();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Photos",
    description: "My personal photos collection.",
    url: `${SITE_URL}/photos`,
    mainEntity: {
      "@type": "ImageGallery",
      image: photos.map((photo) => ({
        "@type": "ImageObject",
        url: photo.image_url,
        caption: photo.title,
        description: photo.description || photo.title,
      })),
    },
  };

  return (
    <>
      <Script
        id="json-ld-photos"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <MediaGalleryClient
        initialItems={photos}
        storageKey="photos_view_mode"
        emptyTitle="Photos"
        emptyText="may appear soon..."
        footerText="thank you"
        altFallback="Photo"
        lightboxAlt="Enlarged Photo"
        itemClassName="photo-item"
      />
    </>
  );
}
