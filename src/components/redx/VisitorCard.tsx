import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { fetchVisitState, recordVisit, setVisitorName, type VisitInfo } from '@/lib/blog';

/**
 * The quiet reader ledger. Every pageview is tallied against this browser's
 * id (no IP, no cookies, no user-agent — the likes already use the same id).
 * A reader who keeps returning and hasn't named themselves is asked once,
 * gently, and never again for a month if they pass. Named readers get a
 * nearly invisible chip, so the site remembers without making a fuss.
 */

const ASK_AFTER = 2; // visits before the site dares to ask
const DISMISS_KEY = 'redx-name-asked';
const DISMISS_DAYS = 30;

const VisitorCard = () => {
  const location = useLocation();
  const [info, setInfo] = useState<VisitInfo | null>(null);
  const [ask, setAsk] = useState(false);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const path = location.pathname;
    if (path.startsWith('/admin')) return;
    let alive = true;
    // One tally per path per browser session; reloading the same post is not
    // a new visit — but the tally is still fetched, so a returning reader
    // sees their card on the page they reloaded too.
    let seen: string[] = [];
    let counted = false;
    try {
      seen = JSON.parse(sessionStorage.getItem('redx-seen-paths') || '[]');
      counted = seen.includes(path);
      if (!counted) sessionStorage.setItem('redx-seen-paths', JSON.stringify([...seen, path]));
    } catch {
      /* private mode: count every load, the server dedups nothing but it is honest */
    }
    (counted ? fetchVisitState() : recordVisit(path))
      .then((d) => {
        if (!alive) return;
        setInfo(d);
        let dismissedAt = 0;
        try {
          dismissedAt = Number(localStorage.getItem(DISMISS_KEY) || 0);
        } catch {
          /* a cleared store just means the site may ask again */
        }
        if (d.visits >= ASK_AFTER && !d.name && Date.now() - dismissedAt > DISMISS_DAYS * 86_400_000) {
          setAsk(true);
        }
      })
      .catch(() => {}); // counting is never allowed to disturb the reading
    return () => {
      alive = false;
    };
  }, [location.pathname]);

  useEffect(() => {
    if (ask) inputRef.current?.focus();
  }, [ask]);

  if (location.pathname.startsWith('/admin')) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* nothing to remember, the card just closes */
    }
    setAsk(false);
  };

  const save = async () => {
    setBusy(true);
    try {
      const saved = await setVisitorName(name);
      setInfo((i) => (i ? { ...i, name: saved.name } : saved));
      setAsk(false);
    } catch {
      setAsk(false); // the name is a nicety; never hold the reader hostage to it
    } finally {
      setBusy(false);
    }
  };

  if (ask && info) {
    return (
      <aside
        aria-label="Reader"
        className="fixed right-5 bottom-5 z-50 w-[300px] border border-border bg-background/95 p-5 shadow-xl backdrop-blur"
      >
        <p className="font-display text-[17px] leading-tight text-foreground">
          Visit number {info.visits}.
        </p>
        <p className="mt-2 text-[14px] leading-[1.5] text-muted-foreground">
          You keep coming back. Leave a name? It will prefill the comment forms.
          Optional — skip it and stay a ghost.
        </p>
        <input
          ref={inputRef}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && name.trim() && save()}
          maxLength={40}
          placeholder="A name (or not)"
          aria-label="Your name, optional"
          className="mt-3 w-full border border-border bg-transparent px-3 py-2 text-[15px] text-foreground outline-none focus:border-foreground/50"
        />
        <div className="mt-3 flex items-center gap-4">
          <button
            type="button"
            onClick={save}
            disabled={busy || !name.trim()}
            className="text-[15px] text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:text-signal disabled:opacity-40"
          >
            {busy ? 'Saving…' : 'Save'}
          </button>
          <button
            type="button"
            onClick={dismiss}
            className="text-[14px] text-muted-foreground transition-colors hover:text-foreground"
          >
            No thanks
          </button>
        </div>
      </aside>
    );
  }

  if (info?.name) {
    return (
      <aside
        aria-label="Reader"
        className="fixed right-5 bottom-4 z-50 rounded-full border border-border/60 bg-background/80 px-3 py-1 text-[12px] text-muted-foreground/70 backdrop-blur"
      >
        {info.name} · visit {info.visits}
      </aside>
    );
  }

  return null;
};

export default VisitorCard;
