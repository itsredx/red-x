import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import Rail from '@/components/redx/Rail';
import SiteFooter from '@/components/redx/SiteFooter';
import { fetchSummary, listPosts, type Post } from '@/lib/blog';
import { rise } from '@/components/redx/motion';

/**
 * /blog: what he has written. Rows of one title each, with the date and the
 * counts under it, leading to the post itself. Empty until the first post.
 * If the API cannot be reached the row stays "Nothing written yet." quietly.
 */
const BlogPage = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [likes, setLikes] = useState<Record<string, number>>({});
  const [comments, setComments] = useState<Record<string, number>>({});
  const reduced = useReducedMotion();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      let rows: Post[] = [];
      let summary = { likes: {}, comments: {} } as Awaited<ReturnType<typeof fetchSummary>>;
      try {
        [rows, summary] = await Promise.all([listPosts(), fetchSummary()]);
      } catch {
        rows = [];
      }
      if (!alive) return;
      setPosts(rows);
      setLikes(summary.likes);
      setComments(summary.comments);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const date = (iso: string) =>
    new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <>
      <Rail />
      <main>
        <header className="px-6">
          <h1 className="pt-28 font-display text-[clamp(44px,5.4vw,80px)] leading-[0.95] text-foreground">
            Blog
          </h1>
          <p className="mt-6 max-w-[44ch] text-[18px] leading-[1.5] text-foreground/85">
            What he is learning and building, in his own words.
          </p>
        </header>

        {/* The rows reveal on their own observers, not a parent variant:
            they mount after the fetch lands, and a parent's once-true
            whileInView has already run by then. */}
        <ul className="px-6 py-16">
          {posts.length === 0 && (
            <li className="py-16 text-[18px] text-foreground/75">Nothing written yet.</li>
          )}
          {posts.map((post, i) => (
            <motion.li
              key={post.id}
              {...rise(reduced, Math.min(i * 0.05, 0.4))}
              className="py-12"
            >
              <Link to={`/blog/${post.id}`} className="block group">
                <h2 className="font-display text-[clamp(32px,3.4vw,56px)] leading-[1.02] text-foreground transition-colors group-hover:text-signal">
                  {post.title}
                </h2>
                <p className="mt-3 text-[13px] text-muted-foreground tabular-nums">
                  {date(post.created_at)}
                  <span className="mx-2">·</span>
                  {likes[post.id] ?? 0} {likes[post.id] === 1 ? 'like' : 'likes'}
                  <span className="mx-2">·</span>
                  {comments[post.id] ?? 0} {comments[post.id] === 1 ? 'comment' : 'comments'}
                </p>
                <p className="mt-4 max-w-[58ch] text-[18px] leading-[1.6] text-foreground/85">
                  {post.body.length > 180 ? `${post.body.slice(0, 180).trimEnd()}…` : post.body}
                </p>
              </Link>
            </motion.li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  );
};

export default BlogPage;
