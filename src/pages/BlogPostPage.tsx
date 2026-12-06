import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import Rail from '@/components/redx/Rail';
import SiteFooter from '@/components/redx/SiteFooter';
import {
  addComment,
  getPost,
  getVisitorId,
  hasLiked,
  likeCount,
  listComments,
  setLike,
  type CommentRow,
  type Post,
} from '@/lib/blog';
import { rise } from '@/components/redx/motion';

/**
 * /blog/:id — one post. The title, the date, a like button (one per browser,
 * kept honest by the unique index), the body as paragraphs, and the comments:
 * anyone may write, the name is optional. Deleted posts land on a quiet
 * not-found. Layout in the room's language: spacing and tone, no lines.
 */
const field =
  'w-full border border-border bg-card px-3 py-2 text-[15px] text-foreground placeholder:text-muted-foreground/60 focus:border-signal focus:outline-none';
const label = 'block text-[13px] text-muted-foreground';

const date = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

const BlogPostPage = () => {
  const { id } = useParams();
  const [post, setPost] = useState<Post | null>(null);
  const [missing, setMissing] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [likes, setLikes] = useState(0);
  const [liked, setLiked] = useState(false);
  const [comments, setComments] = useState<CommentRow[]>([]);
  const [name, setName] = useState('');
  const [body, setBody] = useState('');
  const [posting, setPosting] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!id) {
      setMissing(true);
      return;
    }
    let alive = true;
    (async () => {
      try {
        const p = await getPost(id);
        if (!alive) return;
        if (!p) {
          setMissing(true);
          return;
        }
        setPost(p);
        const visitorId = getVisitorId();
        const [count, mine, rows] = await Promise.all([
          likeCount(p.id),
          hasLiked(p.id, visitorId),
          listComments(p.id),
        ]);
        if (!alive) return;
        setLikes(count);
        setLiked(mine);
        setComments(rows);
      } catch (err) {
        if (alive) setLoadError(err instanceof Error ? err.message : 'Could not load this post.');
      }
    })();
    return () => {
      alive = false;
    };
  }, [id]);

  const like = async () => {
    if (!post || liked) return;
    try {
      await setLike(post.id, getVisitorId());
      setLiked(true);
      setLikes(await likeCount(post.id));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'The like did not go through.');
    }
  };

  const comment = async (e: FormEvent) => {
    e.preventDefault();
    if (!post || !body.trim()) return;
    setFormError('');
    setPosting('');
    try {
      await addComment(post.id, name, body.trim());
      setBody('');
      setPosting('Comment posted.');
      setComments(await listComments(post.id));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'The comment did not go through.');
    }
  };

  const paragraphs = post ? post.body.split(/\n\s*\n/).filter((p) => p.trim()) : [];

  return (
    <>
      <Rail />
      <main className="min-h-[70vh]">
        <article className="px-6 pt-28">
          {missing && (
            <div>
              <h1 className="font-display text-[clamp(32px,3.4vw,56px)] leading-[1.02] text-foreground">
                Nothing here
              </h1>
              <p className="mt-6 max-w-[44ch] text-[18px] leading-[1.5] text-foreground/85">
                This post does not exist, or was deleted.
              </p>
              <Link
                to="/blog"
                className="mt-8 inline-block text-[15px] text-signal underline decoration-signal/40 underline-offset-4 transition-opacity hover:opacity-80"
              >
                Back to the blog
              </Link>
            </div>
          )}

          {loadError && !missing && (
            <p className="max-w-[52ch] text-[18px] leading-[1.5] text-foreground/85">{loadError}</p>
          )}

          {post && (
            <>
              <motion.header {...rise(false)} className="max-w-[820px]">
                <p className="text-[13px] text-muted-foreground tabular-nums">
                  {date(post.created_at)}
                  <span className="mx-2">·</span>
                  {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
                </p>
                <h1 className="mt-4 font-display text-[clamp(36px,4.6vw,68px)] leading-[1.0] text-foreground">
                  {post.title}
                </h1>
                <button
                  type="button"
                  onClick={like}
                  aria-pressed={liked}
                  className="mt-8 inline-flex h-11 items-center rounded-full bg-primary px-8 text-[15px] text-primary-foreground transition-opacity hover:opacity-90"
                >
                  {liked ? `Liked · ${likes}` : likes === 0 ? 'Be the first to like it' : `Like · ${likes}`}
                </button>
              </motion.header>

              <div className="mt-14 max-w-[680px] space-y-7">
                {paragraphs.map((p, i) => (
                  <p key={i} className="text-[18px] leading-[1.65] text-foreground/85">
                    {p}
                  </p>
                ))}
              </div>

              <section aria-label="Comments" className="mt-24 pb-24">
                <h2 className="font-display text-[28px] text-foreground">Comments</h2>
                <form onSubmit={comment} className="mt-10 max-w-[680px]">
                  <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">
                    <div>
                      <label className={label} htmlFor="c-name">
                        Name (optional, otherwise Guest)
                      </label>
                      <input
                        id="c-name"
                        className={field}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Guest"
                        maxLength={60}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className={label} htmlFor="c-body">
                        Your comment
                      </label>
                      <textarea
                        id="c-body"
                        rows={3}
                        className={field}
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        required
                        maxLength={2000}
                      />
                    </div>
                  </div>
                  <div className="mt-6 flex items-center gap-6">
                    <button
                      type="submit"
                      className="inline-flex h-11 items-center rounded-full bg-primary px-8 text-[15px] text-primary-foreground transition-opacity hover:opacity-90"
                    >
                      Post comment
                    </button>
                    {posting && <p className="text-[15px] text-foreground/85">{posting}</p>}
                    {formError && <p className="text-[15px] text-signal">{formError}</p>}
                  </div>
                </form>

                <ul className="mt-16 max-w-[680px] space-y-9">
                  {comments.length === 0 && (
                    <li className="text-[15px] text-muted-foreground">
                      No comments yet. Yours opens the floor.
                    </li>
                  )}
                  {comments.map((c) => (
                    <li key={c.id}>
                      <p className="text-[13px] text-muted-foreground tabular-nums">
                        {c.name?.trim() ? c.name : 'Guest'}
                        <span className="mx-2">·</span>
                        {date(c.created_at)}
                      </p>
                      <p className="mt-2 text-[18px] leading-[1.6] text-foreground/85">{c.body}</p>
                    </li>
                  ))}
                </ul>
              </section>
            </>
          )}
        </article>

        {(missing || post) && (
          <div className="px-6 pb-16">
            <Link
              to="/blog"
              className="text-[15px] text-foreground/70 transition-colors hover:text-signal"
            >
              Back to the blog
            </Link>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
};

export default BlogPostPage;
