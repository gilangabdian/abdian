import { Artwork } from '@/types';
import { publicFetch } from './fetch-helper';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const getAllArtworks = async (queryParams: Record<string, string> = {}): Promise<Artwork[]> => {
  const queryString = new URLSearchParams(queryParams).toString();
  const url = `${API_URL}/artworks${queryString ? `?${queryString}` : ''}`;
  const data = await publicFetch<Artwork[]>(url, ['artworks'], []);
  return Array.isArray(data) ? data : [];
};

export const getArtworkById = async (id: string | number): Promise<Artwork | null> => {
  return publicFetch<Artwork | null>(`${API_URL}/artworks/${id}`, ['artworks', `artwork-${id}`], null);
};

export const createArtwork = async (token: string, formData: FormData) => {
  return await fetch(`${API_URL}/artworks`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    body: formData,
  });
};

export const updateArtwork = async (token: string, id: string | number, formData: FormData) => {
  return await fetch(`${API_URL}/artworks/${id}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    body: formData,
  });
};

export const deleteArtwork = async (token: string, id: string | number) => {
  return await fetch(`${API_URL}/artworks/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
  });
};

export const reorderArtworks = async (token: string, ordered_ids: (string | number)[]) => {
  return await fetch(`${API_URL}/artworks/reorder`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    body: JSON.stringify({ ordered_ids }),
  });
};


export const bulkDeleteArtworks = async (token: string, ids: (string | number)[]) => {
  return await fetch(`${API_URL}/artworks/bulk-delete`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ ids }),
  });
};
