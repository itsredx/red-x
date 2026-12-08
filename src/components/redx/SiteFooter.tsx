import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

const nav = [
  { label: 'Projects', to: '/projects' },
  { label: 'Blog', to: '/blog' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

const socials = [
  { label: 'GitHub', href: 'https://github.com/itsredx' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/ahmad-bash-dev/' },
  { label: 'X', href: 'https://x.com/AhmadMBashir2' },
  { label: 'Instagram', href: 'https://instagram.com/4nonsurf' },
];

/**
 * Footer: the practical links in plain text, then the wordmark the way his own
 * showreel prints it — red, all the way across.
 */
export default function SiteFooter() {
  const reduced = useReducedMotion();

  return (
    <footer className="px-6 pt-16 pb-6">
      <div className="flex flex-col justify-between gap-10 sm:flex-row sm:items-start">
        <div className="text-[15px] leading-[1.6] text-foreground/75">
          Ahmad Muhammad Bashir
          <br />
          <a href="mailto:ambashir02@gmail.com" className="transition-colors hover:text-foreground">
            ambashir02@gmail.com
          </a>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2 sm:items-end">
          {nav.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="text-[15px] text-foreground/75 transition-colors hover:text-foreground"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex flex-col gap-2 sm:items-end">
          {socials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[15px] text-foreground/75 transition-colors hover:text-foreground"
            >
              {s.label}
            </a>
          ))}
        </div>
      </div>

      <motion.p
        aria-hidden="true"
        {...(reduced ? {} : { whileInView: { opacity: [0.6, 1] }, transition: { duration: 1.2 } })}
        viewport={{ once: true }}
        className="mt-24 text-center font-display font-medium uppercase leading-[0.85] text-signal"
        style={{ fontSize: 'clamp(72px, 21vw, 300px)', letterSpacing: '0.01em' }}
      >
        Red X
      </motion.p>
      <p className="mt-6 text-[13px] text-muted-foreground">© 2026 Ahmad Muhammad Bashir, Kano</p>
    </footer>
  );
}
