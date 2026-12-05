import { Metadata } from "next";
import Script from "next/script";
import { getAllArtworks } from "@/lib/api/artwork";
import MediaGalleryClient from "@/components/public/gallery/MediaGalleryClient";
import { SITE_URL } from "@/config/site";

export const metadata: Metadata = {
  title: "Artworks",
  description: "My side hobby.",
};

export default async function ArtworksPage() {
  const artworks = await getAllArtworks();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Artworks",
    description: "My side hobby.",
    url: `${SITE_URL}/artworks`,
    mainEntity: {
      "@type": "ImageGallery",
      image: artworks.map((artwork) => ({
        "@type": "ImageObject",
        url: artwork.image_url,
        caption: artwork.title,
        description: artwork.description || artwork.title,
      })),
    },
  };

  return (
    <>
      <Script
        id="json-ld-artworks"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <MediaGalleryClient
        initialItems={artworks}
        storageKey="artworks_view_mode"
        emptyTitle="Artworks"
        emptyText="may appear soon..."
        footerText="Thank you for your interest in my art."
        altFallback="Artwork"
        lightboxAlt="Enlarged Artwork"
        itemClassName="artwork-item"
      />
    </>
  );
}
