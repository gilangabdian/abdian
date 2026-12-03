import { Experience } from '@/types';
import { publicFetch } from './fetch-helper';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const getAllExperiences = async (queryParams: Record<string, string> = {}): Promise<Experience[]> => {
  const queryString = new URLSearchParams(queryParams).toString();
  const url = `${API_URL}/experiences${queryString ? `?${queryString}` : ''}`;
  const data = await publicFetch<Experience[]>(url, ['experiences'], []);
  return Array.isArray(data) ? data : [];
};

export const getExperienceById = async (id: string | number): Promise<Experience | null> => {
  return publicFetch<Experience | null>(`${API_URL}/experiences/${id}`, ['experiences', `experience-${id}`], null);
};

export const createExperience = async (token: string, data: any) => {
  return await fetch(`${API_URL}/experiences`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    body: JSON.stringify(data),
  });
};

export const updateExperience = async (token: string, id: string | number, data: any) => {
  return await fetch(`${API_URL}/experiences/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    body: JSON.stringify(data),
  });
};

export const adminDeleteExperience = async (token: string, id: string | number) => {
  return await fetch(`${API_URL}/experiences/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
  });
};

export const reorderExperiences = async (token: string, ordered_ids: (string | number)[]) => {
  return await fetch(`${API_URL}/experiences/reorder`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    body: JSON.stringify({ ordered_ids }),
  });
};
