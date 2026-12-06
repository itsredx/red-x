/**
 * Projects created in /admin live in PostgreSQL on the fws box and are
 * appended to the site's rows at runtime, after the code-curated list.
 */
import { adminApi, api } from '@/lib/api';
import type { WorkItem } from '@/components/redx/data';

/** A `projects` row. See server/schema.sql. */
export type ProjectRow = {
  id: string;
  created_at: string;
  title: string;
  short?: string | null;
  discipline?: string | null;
  year?: string | null;
  description?: string | null;
  tech?: string[] | null;
  link?: string | null;
  image_url?: string | null;
  featured?: boolean | null;
};

/** The index and the /projects list speak WorkItem; map the row onto it. */
export function toWorkItem(row: ProjectRow): WorkItem {
  return {
    slug: '',
    title: row.title,
    short: row.short || row.title,
    discipline: row.discipline || 'Project',
    year: row.year || undefined,
    description: row.description || '',
    tech: row.tech ?? [],
    link: row.link || undefined,
    imageUrl: row.image_url || undefined,
    home: Boolean(row.featured),
  };
}

export const listProjects = (): Promise<ProjectRow[]> => api<ProjectRow[]>('/api/projects');

export type NewProject = {
  title: string;
  short: string;
  discipline: string;
  year: string;
  description: string;
  tech: string[];
  link: string;
  image_url: string;
  featured: boolean;
};

export async function createProject(project: NewProject): Promise<void> {
  await adminApi('/api/projects', { method: 'POST', body: project });
}

export async function deleteProject(id: string): Promise<void> {
  await adminApi(`/api/projects/${id}`, { method: 'DELETE' });
}
