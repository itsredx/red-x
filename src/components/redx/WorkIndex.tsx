import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { homeItems, type WorkItem } from './data';
import { stagger, child } from './motion';
import { cn } from '@/lib/utils';

/**
 * Work: big names, fixed preview. The names are the index; the active name is
 * full ink while the others rest at 35%; a sticky 4:5 frame shows the active
 * project's real screenshot, images swapped by opacity in 200ms.
 */
export default function WorkIndex({ items = homeItems }: { items?: WorkItem[] }) {
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();

  return (
    <section aria-labelledby="work-heading" className="px-6 pt-16 pb-16 md:pt-36 md:pb-32">
      <div className="lg:grid lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-8">
          <h2 id="work-heading" className="font-display text-[28px] text-foreground">
            The work
          </h2>

          {/* Desktop: pure index rows, no preview inline */}
          <motion.ul
            variants={reduced ? undefined : stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
            className="mt-12 hidden lg:block"
          >
            {items.map((w, i) => (
              <motion.li key={w.title} variants={reduced ? undefined : child}>
                <a
                  href={w.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={w.title}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="flex items-baseline gap-x-8 py-[10px]"
                >
                  <span
                    className={cn(
                      'whitespace-nowrap font-display text-[clamp(44px,5.4vw,80px)] leading-[1.0] transition-colors duration-300',
                      i === active ? 'text-foreground' : 'text-foreground/35 hover:text-foreground/60',
                    )}
                  >
                    {w.short}
                  </span>
                  <span className="ml-auto text-[13px] text-muted-foreground tabular-nums">
                    {w.discipline}
                    {w.year ? `, ${w.year}` : ''}
                  </span>
                </a>
              </motion.li>
            ))}
          </motion.ul>

          {/* Mobile / tablet: its own photograph precedes each name */}
          <ul className="mt-12 space-y-10 lg:hidden">
            {items.map((w) => (
              <li key={w.title}>
                <a href={w.link || undefined} target="_blank" rel="noopener noreferrer" aria-label={w.title} className="block">
                  {(w.slug || w.imageUrl) && (
                    <img
                      src={w.slug ? `/work/${w.slug}.jpg` : w.imageUrl}
                      alt=""
                      className="dimmed aspect-[16/10] w-full bg-card object-cover"
                      loading="lazy"
                    />
                  )}
                  <span className="mt-5 block font-display text-[clamp(30px,9.5vw,40px)] leading-[1.0] text-foreground">
                    {w.short}
                  </span>
                  <span className="mt-1 block text-[13px] text-muted-foreground tabular-nums">
                    {w.discipline}
                    {w.year ? `, ${w.year}` : ''}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <p className="mt-12 text-[15px]">
            <Link
              to="/projects"
              className="text-signal underline decoration-signal/40 underline-offset-4 transition-opacity hover:opacity-80"
            >
              All sixteen projects
            </Link>
          </p>
        </div>

        {/* The fixed preview: every image stacked, opacity does the swap */}
        <div className="hidden lg:col-span-4 lg:block">
          <div className="sticky top-[15vh] aspect-[4/5] overflow-hidden bg-card">
            {items.map(
              (w, i) =>
                (w.slug || w.imageUrl) && (
                  <img
                    key={w.slug || w.imageUrl || i}
                    src={w.slug ? `/work/${w.slug}.jpg` : w.imageUrl}
                    alt={w.title}
                    className={cn(
                      'dimmed absolute inset-0 h-full w-full object-cover transition-opacity duration-200',
                      w.ip === 'top' ? 'object-top' : 'object-center',
                      i === active ? 'opacity-100' : 'opacity-0',
                    )}
                    loading="lazy"
                  />
                ),
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
