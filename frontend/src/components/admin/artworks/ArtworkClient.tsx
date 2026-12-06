"use client";

import React from "react";
import AdminMediaManagerClient from "@/components/admin/media/AdminMediaManagerClient";
import { getAllArtworks, createArtwork, deleteArtwork, bulkDeleteArtworks } from "@/lib/api/artwork";

export default function ArtworkClient() {
  return (
    <AdminMediaManagerClient
      title="Artworks"
      singularLabel="Artwork"
      pluralLabel="Artworks"
      fetchItems={getAllArtworks}
      createItem={createArtwork}
      deleteItem={deleteArtwork}
      bulkDeleteItems={bulkDeleteArtworks}
    />
  );
}
