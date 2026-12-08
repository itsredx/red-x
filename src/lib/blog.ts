/**
 * The blog's data layer: posts written in /admin, likes and comments from
 * visitors. One like per browser (the unique index in server/schema.sql keeps
 * the count honest); a comment carries an optional name. Every function
 * returns plain values or throws an Error with copy a reader can act on.
 */
import { adminApi, api, friendlyError, setToken } from '@/lib/api';

export type Post = {
  id: string;
  created_at: string;
  title: string;
  body: string;
};

export type CommentRow = {
  id: string;
  created_at: string;
  post_id: string;
  name: string | null;
  body: string;
};

export type PostComment = CommentRow & { post_title?: string | null };

export type Summary = {
  likes: Record<string, number>;
  comments: Record<string, number>;
};

/** Stable id for this browser, so the like count can stay honest without accounts. */
export const getVisitorId = (): string => {
  const existing = localStorage.getItem('redx-visitor');
  if (existing) return existing;
  const fresh =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `v-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  try {
    localStorage.setItem('redx-visitor', fresh);
  } catch {
    /* private mode: the like still goes through, just not remembered */
  }
  return fresh;
};

/**
 * The first few lines of a post with the markdown syntax stripped — the text
 * the /blog index shows under each title. Fenced code and images drop out
 * entirely; links keep their words; emphasis loses its marks.
 */
export function plainExcerpt(body: string, max = 180): string {
  const text = body
    .replace(/```[\s\S]*?(```|$)/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s{0,3}>\s?/gm, '')
    .replace(/^\s{0,3}([-*+]|\d+\.)\s+/gm, '')
    .replace(/^\s{0,3}(-{3,}|_{3,})\s*$/gm, '')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)([^*_]*?)\1/g, '$2')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;
}

export async function listPosts(): Promise<Post[]> {
  return api<Post[]>('/api/posts');
}

/* --------------------------------- readers --------------------------------- */

export type VisitInfo = { visits: number; name: string | null };

/** Where a reader's chosen name lives, so comment forms can prefill it. */
export const VISITOR_NAME_KEY = 'redx-name';

export const rememberedName = (): string => {
  try {
    return localStorage.getItem(VISITOR_NAME_KEY) || '';
  } catch {
    return '';
  }
};

/**
 * Tell the server this browser opened a page. Returns the reader's session
 * tally and chosen name; failures are silent by design — counting may never
 * disturb the reading.
 */
export async function recordVisit(path: string): Promise<VisitInfo> {
  return api<VisitInfo>('/api/visit', {
    method: 'POST',
    body: { visitor_id: getVisitorId(), path },
  });
}

/** The tally as it stands, recording nothing — for paths this session already counted. */
export async function fetchVisitState(): Promise<VisitInfo> {
  return api<VisitInfo>(`/api/visit?visitor_id=${encodeURIComponent(getVisitorId())}`);
}

/** The name a reader chose (or cleared); remembered locally to prefill comments. */
export async function setVisitorName(name: string): Promise<VisitInfo> {
  const { name: saved } = await api<{ name: string | null }>('/api/visitor', {
    method: 'POST',
    body: { visitor_id: getVisitorId(), name },
  });
  try {
    if (saved) localStorage.setItem(VISITOR_NAME_KEY, saved);
    else localStorage.removeItem(VISITOR_NAME_KEY);
  } catch {
    /* private mode: the name lives on the server for this session only */
  }
  return { name: saved, visits: 0 };
}

export type ReaderStats = {
  readers: number;
  pageviews: number;
  topPaths: { path: string; views: number }[];
  namedReaders: { name: string; visits: number; first_seen: string }[];
};

/** Reader numbers for the admin panel. */
export async function fetchReaderStats(): Promise<ReaderStats> {
  return adminApi<ReaderStats>('/api/stats');
}

export async function getPost(id: string): Promise<Post | null> {
  const post = await api<Post & { error?: string }>(`/api/posts/${id}`);
  return post?.id ? (post as Post) : null;
}

export async function createPost(title: string, body: string): Promise<void> {
  await adminApi('/api/posts', { method: 'POST', body: { title, body } });
}

export async function deletePost(id: string): Promise<void> {
  await adminApi(`/api/posts/${id}`, { method: 'DELETE' });
}

/** Rewrite a published post: same id, same comments, new words. */
export async function updatePost(id: string, title: string, body: string): Promise<void> {
  await adminApi(`/api/posts/${id}`, { method: 'PUT', body: { title, body } });
}

/** Per-post like and comment counts, for the blog index. */
export async function fetchSummary(): Promise<Summary> {
  return api<Summary>('/api/summary');
}

export async function likeCount(postId: string): Promise<number> {
  const { count } = await api<{ count: number }>(`/api/posts/${postId}/likes`);
  return count;
}

/** Has this browser liked it already (the count's source of truth). */
export async function hasLiked(postId: string, visitorId: string): Promise<boolean> {
  const { liked } = await api<{ liked: boolean }>(`/api/posts/${postId}/likes?v=${encodeURIComponent(visitorId)}`);
  return liked;
}

/**
 * One like per visitor, recorded server-side. Returns the current state:
 * true when this browser's like now stands on the post.
 */
export async function setLike(postId: string, visitorId: string): Promise<boolean> {
  const { liked } = await api<{ liked: boolean }>(`/api/posts/${postId}/likes`, {
    method: 'POST',
    body: { visitorId },
  });
  return liked;
}

export async function listComments(postId: string): Promise<CommentRow[]> {
  return api<CommentRow[]>(`/api/posts/${postId}/comments`);
}

export async function addComment(postId: string, name: string, body: string): Promise<void> {
  await api(`/api/posts/${postId}/comments`, {
    method: 'POST',
    body: { name, body },
  });
}

export async function deleteComment(id: string): Promise<void> {
  await adminApi(`/api/comments/${id}`, { method: 'DELETE' });
}

/** The moderation feed for /admin: newest comments, with their post's title. */
export async function listAllComments(): Promise<PostComment[]> {
  const rows = await adminApi<PostComment[]>('/api/comments');
  return rows.map((c) => ({ ...c, post_title: c.post_title ?? undefined }));
}

/** Sign the admin in; the token lives in localStorage for the next visits. */
export async function adminLogin(password: string): Promise<void> {
  const { token } = await api<{ token: string }>('/api/login', {
    method: 'POST',
    body: { password },
  });
  setToken(token);
}

export { friendlyError };
