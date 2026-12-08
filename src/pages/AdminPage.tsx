import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Rail from '@/components/redx/Rail';
import SiteFooter from '@/components/redx/SiteFooter';
import { SessionExpired, api, friendlyError, getToken, setToken, uploadMedia } from '@/lib/api';
import { Markdown } from '@/components/redx/Markdown';
import { createProject, deleteProject, listProjects, type ProjectRow } from '@/lib/projects';
import {
  adminLogin,
  createPost,
  deleteComment,
  deletePost,
  fetchReaderStats,
  listAllComments,
  listPosts,
  updatePost,
  type Post,
  type PostComment,
  type ReaderStats,
} from '@/lib/blog';

/**
 * /admin: create the rows the portfolio lists, and write the blog. Sign in
 * with the ADMIN_PASSWORD set in the API's .env on the fws box (see
 * server/DEPLOY.md); forms go straight into the `projects`, `posts` tables and
 * both public lists pick them up on the next load. Layout in the room's
 * language: 15px fields, spacing and tone instead of lines.
 */

const field =
  'w-full border border-border bg-card px-3 py-2 text-[15px] text-foreground placeholder:text-muted-foreground/60 focus:border-signal focus:outline-none';
const label = 'block text-[13px] text-muted-foreground';

const date = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

const AdminPage = () => {
  const [session, setSession] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [rows, setRows] = useState<ProjectRow[]>([]);
  const [listError, setListError] = useState('');
  const [saved, setSaved] = useState('');

  const [blogPosts, setBlogPosts] = useState<Post[]>([]);
  const [blogForm, setBlogForm] = useState({ title: '', body: '' });
  const [blogSaved, setBlogSaved] = useState('');
  const [blogError, setBlogError] = useState('');
  const [editing, setEditing] = useState<Post | null>(null);
  const blogFormRef = useRef<HTMLFormElement>(null);
  const [preview, setPreview] = useState(false);
  const [uploading, setUploading] = useState('');
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const projectImageInputRef = useRef<HTMLInputElement>(null);

  /** Any admin call dying with a dead token drops the panel back to sign-in. */
  const guard = (err: unknown) => {
    if (err instanceof SessionExpired) {
      setSession(false);
      return 'Your session expired. Sign in again.';
    }
    return friendlyError(err);
  };

  /** Upload a project screenshot; the field then holds the /media/ url. */
  const uploadProjectImage = async (file: File) => {
    setSaved(`Uploading ${file.name}…`);
    try {
      const url = await uploadMedia(file);
      setForm((f) => ({ ...f, imageUrl: url }));
      setSaved('Screenshot uploaded. Create the project to put it on the site.');
    } catch (err) {
      setSaved(`Could not upload: ${guard(err)}`);
    }
  };

  /** Upload the file, then drop the markdown where the cursor was. */
  const insertImage = async (file: File) => {
    setUploading(`Uploading ${file.name}…`);
    try {
      const url = await uploadMedia(file);
      const alt = file.name.replace(/\.[^.]+$/, '');
      const markdown = `![${alt}](${url})`;
      const at = bodyRef.current?.selectionStart ?? blogForm.body.length;
      setBlogForm((f) => ({
        ...f,
        body: f.body.slice(0, at) + markdown + f.body.slice(at),
      }));
      setUploading('');
    } catch (err) {
      setUploading(`Could not upload: ${guard(err)}`);
    }
  };
  const [allComments, setAllComments] = useState<PostComment[]>([]);
  const [readers, setReaders] = useState<ReaderStats | null>(null);

  const [form, setForm] = useState({
    title: '',
    short: '',
    discipline: '',
    year: '',
    description: '',
    tech: '',
    link: '',
    imageUrl: '',
    featured: false,
  });

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    api('/api/me', { token })
      .then(() => setSession(true))
      .catch(() => setToken(null));
  }, []);

  const loadRows = async () => {
    try {
      setRows(await listProjects());
      setListError('');
    } catch (err) {
      setListError(friendlyError(err));
    }
  };

  useEffect(() => {
    if (session) {
      loadRows();
      loadBlog();
      loadReaders();
    }
  }, [session]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Who has been reading, for the Readers section. */
  const loadReaders = async () => {
    try {
      setReaders(await fetchReaderStats());
    } catch {
      setReaders(null); // numbers are a luxury, not a requirement
    }
  };

  /** Posts and the moderation feed for the blog section. */
  const loadBlog = async () => {
    try {
      const [posts, comments] = await Promise.all([listPosts(), listAllComments()]);
      setBlogPosts(posts);
      setAllComments(comments);
      setBlogError('');
    } catch (err) {
      setBlogError(err instanceof Error ? err.message : 'Could not load the blog.');
    }
  };

  const signIn = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      await adminLogin(password);
      setSession(true);
      setPassword('');
    } catch (err) {
      setAuthError(friendlyError(err));
    }
  };

  const create = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaved('');
    try {
      await createProject({
        title: form.title,
        short: form.short,
        discipline: form.discipline,
        year: form.year,
        description: form.description,
        tech: form.tech
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        link: form.link,
        image_url: form.imageUrl,
        featured: form.featured,
      });
      setSaved('Saved. It is on the site from the next page load.');
      setForm({ title: '', short: '', discipline: '', year: '', description: '', tech: '', link: '', imageUrl: '', featured: false });
      loadRows();
    } catch (err) {
      setSaved(`Could not save: ${guard(err)}`);
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm('Delete this project from the site?')) return;
    try {
      await deleteProject(id);
      loadRows();
    } catch (err) {
      setListError(guard(err));
    }
  };

  /** Load a post back into the form and scroll to it. */
  const startEdit = (post: Post) => {
    setEditing(post);
    setBlogForm({ title: post.title, body: post.body });
    setBlogSaved('');
    setBlogError('');
    setPreview(false);
    requestAnimationFrame(() => blogFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const cancelEdit = () => {
    setEditing(null);
    setBlogForm({ title: '', body: '' });
    setBlogSaved('');
  };

  const createBlogPost = async (e: FormEvent) => {
    e.preventDefault();
    if (!blogForm.title.trim() || !blogForm.body.trim()) return;
    setBlogSaved('');
    try {
      if (editing) {
        await updatePost(editing.id, blogForm.title.trim(), blogForm.body.trim());
        setBlogSaved('Saved. The post is updated on /blog.');
        setEditing(null);
        setBlogForm({ title: '', body: '' });
      } else {
        await createPost(blogForm.title.trim(), blogForm.body.trim());
        setBlogSaved('Posted. It is live on /blog.');
        setBlogForm({ title: '', body: '' });
      }
      loadBlog();
    } catch (err) {
      setBlogSaved(guard(err));
    }
  };

  const removePost = async (id: string) => {
    if (!window.confirm('Delete this post, with its likes and comments?')) return;
    setBlogError('');
    try {
      await deletePost(id);
      loadBlog();
    } catch (err) {
      setBlogError(guard(err));
    }
  };

  const removeComment = async (id: string) => {
    if (!window.confirm('Delete this comment?')) return;
    setBlogError('');
    try {
      await deleteComment(id);
      setAllComments(await listAllComments());
    } catch (err) {
      setBlogError(guard(err));
    }
  };

  return (
    <>
      <Rail hideAction />
      <main className="min-h-[80vh]">
        <div className="px-6">
          <h1 className="pt-28 font-display text-[28px] leading-none text-foreground">Admin</h1>
        </div>

        {!session && (
          <section aria-label="Sign in" className="px-6 pt-16 pb-24">
            <form onSubmit={signIn} className="max-w-[380px] space-y-5 pt-10">
              <div>
                <label className={label} htmlFor="admin-password">
                  Admin password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={field}
                  required
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-11 items-center rounded-full bg-primary px-8 text-[15px] text-primary-foreground transition-opacity hover:opacity-90"
              >
                Sign in
              </button>
              {authError && <p className="text-[15px] text-signal">{authError}</p>}
            </form>
          </section>
        )}

        {session && (
          <section aria-label="Projects" className="px-6 pt-16 pb-24">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-[28px] text-foreground">Projects</h2>
              <button
                type="button"
                onClick={() => {
                  setToken(null);
                  setSession(false);
                }}
                className="text-[15px] text-foreground/70 transition-colors hover:text-signal"
              >
                Sign out
              </button>
            </div>

            <form onSubmit={create} className="mt-12 max-w-[720px]">
              <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className={label} htmlFor="f-title">
                    Title (the only required field)
                  </label>
                  <input
                    id="f-title"
                    className={field}
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="FarmWisely"
                    required
                  />
                </div>
                <div>
                  <label className={label} htmlFor="f-short">
                    Short name (the row on the home index)
                  </label>
                  <input
                    id="f-short"
                    className={field}
                    value={form.short}
                    onChange={(e) => setForm({ ...form, short: e.target.value })}
                    placeholder="FarmWisely"
                  />
                </div>
                <div>
                  <label className={label} htmlFor="f-discipline">
                    One line on what it is
                  </label>
                  <input
                    id="f-discipline"
                    className={field}
                    value={form.discipline}
                    onChange={(e) => setForm({ ...form, discipline: e.target.value })}
                    placeholder="AI for farmers"
                  />
                </div>
                <div>
                  <label className={label} htmlFor="f-year">
                    Year (only if it truly has one)
                  </label>
                  <input
                    id="f-year"
                    className={field}
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    placeholder="2025"
                  />
                </div>
                <div>
                  <label className={label} htmlFor="f-link">
                    Link
                  </label>
                  <input
                    id="f-link"
                    type="url"
                    className={field}
                    value={form.link}
                    onChange={(e) => setForm({ ...form, link: e.target.value })}
                    placeholder="https://"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={label} htmlFor="f-description">
                    Description
                  </label>
                  <textarea
                    id="f-description"
                    rows={3}
                    className={field}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>
                <div>
                  <label className={label} htmlFor="f-tech">
                    Tech (comma separated)
                  </label>
                  <input
                    id="f-tech"
                    className={field}
                    value={form.tech}
                    onChange={(e) => setForm({ ...form, tech: e.target.value })}
                    placeholder="Flutter, Groq, Llama 3.3"
                  />
                </div>
                <div>
                  <label className={label} htmlFor="f-image">
                    Screenshot URL (optional)
                  </label>
                  <input
                    id="f-image"
                    type="url"
                    className={field}
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    placeholder="https://"
                  />
                  <button
                    type="button"
                    onClick={() => projectImageInputRef.current?.click()}
                    className="mt-2 text-[13px] text-foreground/70 transition-colors hover:text-signal"
                  >
                    or upload from this computer
                  </button>
                  <input
                    ref={projectImageInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (file) uploadProjectImage(file);
                    }}
                  />
                </div>
                <label
                  htmlFor="f-featured"
                  className="flex items-center gap-3 text-[15px] text-foreground/85 md:col-span-2"
                >
                  <input
                    id="f-featured"
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="h-4 w-4 accent-[#ff4a3d]"
                  />
                  Also list it on the home page index
                </label>
              </div>

              <div className="mt-8 flex items-center gap-6">
                <button
                  type="submit"
                  className="inline-flex h-11 items-center rounded-full bg-primary px-8 text-[15px] text-primary-foreground transition-opacity hover:opacity-90"
                >
                  Create project
                </button>
                {saved && <p className="text-[15px] text-foreground/85">{saved}</p>}
              </div>
            </form>

            {listError && <p className="mt-10 text-[15px] text-signal">{listError}</p>}

            <ul className="mt-16 max-w-[720px] space-y-5">
              {rows.length === 0 && (
                <li className="text-[15px] text-muted-foreground">Nothing created yet.</li>
              )}
              {rows.map((row) => (
                <li key={row.id} className="flex items-baseline justify-between gap-6 py-4">
                  <span className="text-[18px] text-foreground">
                    {row.title}
                    {row.featured && (
                      <span className="ml-3 text-[13px] text-muted-foreground">· home index</span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => remove(row.id)}
                    className="shrink-0 text-[15px] text-foreground/70 transition-colors hover:text-signal"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {session && (
          <section aria-label="Blog" className="px-6 pt-12 pb-24">
            <h2 className="font-display text-[28px] text-foreground">Blog</h2>
            <p className="mt-3 max-w-[52ch] text-[15px] text-muted-foreground">
              Write a post in markdown — headings, code, lists, images — and read
              what visitors left under it. The Preview button shows it as readers
              will see it.
            </p>

            <form ref={blogFormRef} onSubmit={createBlogPost} className="mt-12 max-w-[720px] scroll-mt-24">
              <h3 className="font-display text-[22px] text-foreground">
                {editing ? `Editing: ${editing.title}` : 'New post'}
              </h3>
              <div className="mt-8 grid gap-x-6 gap-y-5 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className={label} htmlFor="b-title">
                    Title
                  </label>
                  <input
                    id="b-title"
                    className={field}
                    value={blogForm.title}
                    onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                    placeholder="How Nizam got its module system"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={label} htmlFor="b-body">
                    Body
                  </label>
                  <textarea
                    id="b-body"
                    ref={bodyRef}
                    rows={10}
                    className={field}
                    value={blogForm.body}
                    onChange={(e) => setBlogForm({ ...blogForm, body: e.target.value })}
                    required
                  />
                  <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-muted-foreground">
                    <button
                      type="button"
                      onClick={() => imageInputRef.current?.click()}
                      className="text-foreground/70 transition-colors hover:text-signal"
                    >
                      Add image from this computer
                    </button>
                    <span>
                      Markdown works: **bold**, `code`, ``` code blocks ``` , # headings,
                      lists, [links](https://)
                    </span>
                    {uploading && <span className="text-foreground/85">{uploading}</span>}
                  </div>
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = ''; // allow re-choosing the same file
                      if (file) insertImage(file);
                    }}
                  />
                </div>
              </div>
              <div className="mt-8 flex items-center gap-6">
                <button
                  type="button"
                  onClick={() => setPreview((p) => !p)}
                  className="text-[15px] text-foreground/70 transition-colors hover:text-signal"
                >
                  {preview ? 'Hide preview' : 'Preview'}
                </button>
              </div>
              {preview && (
                <div className="mt-10 max-w-[680px] border-t border-border pt-10">
                  {blogForm.body.trim() ? (
                    <Markdown>{blogForm.body}</Markdown>
                  ) : (
                    <p className="text-[18px] text-muted-foreground">Nothing to preview yet.</p>
                  )}
                </div>
              )}
              <div className="mt-8 flex flex-wrap items-center gap-6">
                <button
                  type="submit"
                  className="inline-flex h-11 items-center rounded-full bg-primary px-8 text-[15px] text-primary-foreground transition-opacity hover:opacity-90"
                >
                  {editing ? 'Save changes' : 'Create post'}
                </button>
                {editing && (
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="text-[15px] text-foreground/70 transition-colors hover:text-signal"
                  >
                    Cancel editing
                  </button>
                )}
                {blogSaved && <p className="text-[15px] text-foreground/85">{blogSaved}</p>}
              </div>
            </form>

            {blogError && (
              <p className="mt-10 max-w-[60ch] text-[15px] text-signal">{blogError}</p>
            )}

            <ul className="mt-16 max-w-[720px] space-y-5">
              {blogPosts.length === 0 && (
                <li className="text-[15px] text-muted-foreground">No posts yet.</li>
              )}
              {blogPosts.map((post) => (
                <li key={post.id} className="py-4">
                  <div className="flex items-baseline justify-between gap-6">
                    <Link
                      to={`/blog/${post.id}`}
                      className="text-[18px] text-foreground transition-colors hover:text-signal"
                    >
                      {post.title}
                    </Link>
                    <span className="flex shrink-0 items-baseline gap-5">
                      <button
                        type="button"
                        onClick={() => startEdit(post)}
                        className="text-[15px] text-foreground/70 transition-colors hover:text-signal"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => removePost(post.id)}
                        className="text-[15px] text-foreground/70 transition-colors hover:text-signal"
                      >
                        Delete
                      </button>
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] text-muted-foreground tabular-nums">
                    {date(post.created_at)}
                  </p>
                </li>
              ))}
            </ul>

            <h2 className="mt-20 font-display text-[28px] text-foreground">Recent comments</h2>
            <ul className="mt-10 max-w-[720px] space-y-4">
              {allComments.length === 0 && (
                <li className="text-[15px] text-muted-foreground">
                  No comments yet. When visitors write under a post, they show up here for you to keep or delete.
                </li>
              )}
              {allComments.map((c) => (
                <li key={c.id} className="py-3">
                  <div className="flex items-baseline justify-between gap-6">
                    <p className="text-[13px] text-muted-foreground tabular-nums">
                      {c.name?.trim() ? c.name : 'Guest'}
                      <span className="mx-2">·</span>
                      on {c.post_title ? c.post_title : 'a deleted post'}
                      <span className="mx-2">·</span>
                      {date(c.created_at)}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeComment(c.id)}
                      className="shrink-0 text-[15px] text-foreground/70 transition-colors hover:text-signal"
                    >
                      Delete
                    </button>
                  </div>
                  <p className="mt-1 max-w-[60ch] text-[15px] leading-[1.5] text-foreground/85">
                    {c.body}
                  </p>
                </li>
              ))}
            </ul>

            <h2 className="mt-20 font-display text-[28px] text-foreground">Readers</h2>
            {readers ? (
              <div className="mt-10 max-w-[720px]">
                <p className="text-[15px] text-muted-foreground">
                  <span className="text-foreground tabular-nums">{readers.readers}</span> browsers
                  have read here · <span className="text-foreground tabular-nums">{readers.pageviews}</span>{' '}
                  pages opened. A visit is a session; refreshing within half an hour does not inflate it.
                </p>
                {readers.topPaths.length > 0 && (
                  <ul className="mt-8 max-w-[480px] space-y-2">
                    {readers.topPaths.map((p) => (
                      <li key={p.path} className="flex items-baseline justify-between gap-6 text-[15px]">
                        <span className="text-foreground/85">{p.path}</span>
                        <span className="text-muted-foreground tabular-nums">{p.views}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {readers.namedReaders.length > 0 && (
                  <>
                    <h3 className="mt-12 font-display text-[20px] text-foreground">Named readers</h3>
                    <ul className="mt-6 space-y-2">
                      {readers.namedReaders.map((r) => (
                        <li key={r.name} className="text-[15px] text-foreground/85">
                          {r.name}
                          <span className="mx-2 text-muted-foreground">·</span>
                          <span className="text-muted-foreground tabular-nums">
                            {r.visits} {r.visits === 1 ? 'visit' : 'visits'} since {r.first_seen}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            ) : (
              <p className="mt-10 max-w-[720px] text-[15px] text-muted-foreground">
                Reader numbers could not be loaded right now.
              </p>
            )}
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
};

export default AdminPage;
