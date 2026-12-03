import { Photo } from '@/types';
import { publicFetch } from './fetch-helper';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const getAllPhotos = async (queryParams: Record<string, string> = {}): Promise<Photo[]> => {
  const queryString = new URLSearchParams(queryParams).toString();
  const url = `${API_URL}/photos${queryString ? `?${queryString}` : ''}`;
  const data = await publicFetch<Photo[]>(url, ['photos'], []);
  return Array.isArray(data) ? data : [];
};

export const getPhotoById = async (id: string | number): Promise<Photo | null> => {
  return publicFetch<Photo | null>(`${API_URL}/photos/${id}`, ['photos', `photo-${id}`], null);
};

export const createPhoto = async (token: string, formData: FormData) => {
  return await fetch(`${API_URL}/photos`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    body: formData,
  });
};

export const updatePhoto = async (token: string, id: string | number, formData: FormData) => {
  return await fetch(`${API_URL}/photos/${id}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    body: formData,
  });
};

export const deletePhoto = async (token: string, id: string | number) => {
  return await fetch(`${API_URL}/photos/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
  });
};


export const bulkDeletePhotos = async (token: string, ids: (string | number)[]) => {
  return await fetch(`${API_URL}/photos/bulk-delete`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ ids }),
  });
};
