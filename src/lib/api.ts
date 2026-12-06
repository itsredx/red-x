/**
 * The client for the data API that lives on the fws box next to this site
 * (see server/DEPLOY.md): PostgreSQL behind a small Node service. By default
 * the calls go to the same origin (nginx proxies /api to the API), so no CORS
 * is involved; set VITE_API_URL to reach the API from elsewhere (dev).
 * Writes carry the admin token from POST /api/login in the Authorization
 * header, so no cookies are involved.
 */

const base = ((import.meta.env.VITE_API_URL as string | undefined)?.trim() || '').replace(/\/+$/, '');

const TOKEN_KEY = 'redx-admin-token';

export const getToken = (): string | null => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setToken = (token: string | null): void => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* private mode: admin stays signed in for this page only */
  }
};

/** Map a fetch failure to copy a person can act on. */
export function friendlyError(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err);
  if (/failed to fetch|networkerror|load failed|timed? ?out/i.test(message)) {
    return 'The data API is not reachable right now. If this keeps up, the service on the server needs a look.';
  }
  return message;
}

/** Thrown when the server rejects the admin token; the UI signs out. */
export class SessionExpired extends Error {}

export async function api<T>(
  path: string,
  options: { method?: string; body?: unknown; token?: string | null } = {},
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${base}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch (err) {
    throw new Error(friendlyError(err));
  }
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) {
    // The server no longer knows this token (password rotated, admin
    // password changed): clear it so the panel falls back to sign-in.
    if (res.status === 401 && options.token) {
      setToken(null);
      throw new SessionExpired('Your session expired. Sign in again.');
    }
    throw new Error(data.error || `The server answered with ${res.status}.`);
  }
  return data as T;
}

export const adminApi = async <T>(path: string, options: { method?: string; body?: unknown } = {}) => {
  const token = getToken();
  if (!token) throw new Error('Sign in first.');
  return api<T>(path, { ...options, token });
};

/** Upload an image from the local machine; returns the /media/ url it now lives at. */
export async function uploadMedia(file: File): Promise<string> {
  const token = getToken();
  if (!token) throw new Error('Sign in first.');
  let res: Response;
  try {
    res = await fetch(`${base}/api/media`, {
      method: 'POST',
      body: file,
      headers: { 'Content-Type': file.type, Authorization: `Bearer ${token}` },
    });
  } catch (err) {
    throw new Error(friendlyError(err));
  }
  const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (res.status === 401) {
    setToken(null);
    throw new SessionExpired('Your session expired. Sign in again.');
  }
  if (!res.ok || !data.url) throw new Error(data.error || 'The upload did not go through.');
  return data.url;
}
