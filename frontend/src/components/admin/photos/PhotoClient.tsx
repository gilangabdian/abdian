"use client";

import React from "react";
import AdminMediaManagerClient from "@/components/admin/media/AdminMediaManagerClient";
import { getAllPhotos, createPhoto, deletePhoto, bulkDeletePhotos } from "@/lib/api/photo";

export default function PhotoClient() {
  return (
    <AdminMediaManagerClient
      title="Photos"
      singularLabel="Photo"
      pluralLabel="Photos"
      fetchItems={getAllPhotos}
      createItem={createPhoto}
      deleteItem={deletePhoto}
      bulkDeleteItems={bulkDeletePhotos}
    />
  );
}
