import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

/**
 * The site bar. One 64px bar for every page, stuck at the top of the document
 * from the first paint: the name links home, three links run the site, the
 * action on the right (except on /contact, which is the action).
 */

type RailProps = {
  /** /contact already is the action; do not repeat it */
  hideAction?: boolean;
};

const navLinks = [
  { to: '/about', label: 'About' },
  { to: '/projects', label: 'Projects' },
  { to: '/blog', label: 'Blog' },
];

const menuLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/projects', label: 'Projects' },
  { to: '/blog', label: 'Blog' },
  { to: '/contact', label: 'Contact' },
];

const site = 'Red X, developer';

function NameElement() {
  return (
    <Link
      to="/"
      className="whitespace-nowrap font-display text-[clamp(32px,2.5vw,36px)] leading-none text-foreground transition-colors hover:text-signal"
    >
      {site}
    </Link>
  );
}

function RailInner({ hideAction, onMenu }: { hideAction?: boolean; onMenu: () => void }) {
  return (
    <div className="flex h-16 items-center gap-6 px-6">
      <NameElement />

      <nav aria-label="Site" className="ml-auto hidden items-center gap-7 text-[15px] md:flex">
        {navLinks.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            className="text-foreground/85 transition-colors hover:text-signal"
          >
            {l.label}
          </Link>
        ))}
      </nav>

      <button
        type="button"
        onClick={onMenu}
        aria-haspopup="dialog"
        className="text-[15px] text-foreground/85 md:hidden"
      >
        Menu
      </button>

      {!hideAction && (
        <Link
          to="/contact"
          className="hidden h-9 items-center rounded-full bg-primary px-5 text-[15px] text-primary-foreground transition-opacity hover:opacity-90 md:inline-flex"
        >
          Contact
        </Link>
      )}
    </div>
  );
}

export default function Rail({ hideAction }: RailProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const headingId = useId();

  useEffect(() => {
    if (!menuOpen) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  return (
    <>
      <header aria-labelledby={headingId} className="sticky top-0 z-40 bg-background">
        <span id={headingId} className="sr-only">
          {site} — site header
        </span>
        <RailInner hideAction={hideAction} onMenu={() => setMenuOpen(true)} />
      </header>

      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Site links"
          className="fixed inset-0 z-50 flex flex-col bg-background px-6 py-4"
        >
          <div className="flex h-12 items-center justify-between">
            <span className="font-display text-[22px] leading-none text-foreground">Red X</span>
            <button
              ref={closeRef}
              type="button"
              onClick={() => setMenuOpen(false)}
              className="text-[15px] text-foreground/85"
            >
              Close
            </button>
          </div>
          <nav aria-label="Site links" className="mt-14 flex flex-col items-start gap-8">
            {menuLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setMenuOpen(false)}
                className="font-display text-[36px] leading-none text-foreground transition-colors hover:text-signal"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto mb-6 space-y-3 text-[15px]">
            <a href="mailto:ambashir02@gmail.com" className="block text-signal">
              ambashir02@gmail.com
            </a>
            <p className="text-foreground/60">
              <a
                href="https://github.com/itsredx"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-foreground"
              >
                GitHub
              </a>
              {' · '}
              <a
                href="https://linkedin.com/in/ahmad-bash-dev/"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-foreground"
              >
                LinkedIn
              </a>
              {' · '}
              <a
                href="https://x.com/AhmadMBashir2"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-foreground"
              >
                X
              </a>
              {' · '}
              <a
                href="https://instagram.com/4nonsurf"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-foreground"
              >
                Instagram
              </a>
            </p>
          </div>
        </div>
      )}
    </>
  );
}
