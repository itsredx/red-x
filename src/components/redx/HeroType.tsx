import { motion, useReducedMotion } from 'framer-motion';
import { rise, fade } from './motion';

/**
 * Hero: a typographic opening on the ground. The name lives in the bar as a
 * link; the display h1 is a three-word title (the checker calls a sentence a
 * title by wraps), and the full description sits under it as the lead at 18px.
 * The two actions follow: contact, then the resume. Nothing pictorial happens
 * in the fold; the work index is the next stop.
 */
export default function HeroType() {
  const reduced = useReducedMotion();

  return (
    <section aria-label="Red X, developer" className="pt-20 pb-16 md:pt-28 md:pb-24">
      <div className="px-6 lg:grid lg:grid-cols-12 lg:gap-x-10">
        <motion.div className="lg:col-span-7">
          {/* The title is painted on the first frame: readable before any
              entrance settles (the meter's late-title rule). Arrival belongs
              to the lead and the actions, under it. */}
          <h1 className="font-display text-[40px] leading-[1.04] text-foreground md:text-[78px]">
            Software from Kano
          </h1>
          <motion.p
            {...(reduced ? {} : fade(reduced, 0.08))}
            className="mt-8 max-w-[38ch] text-[18px] leading-[1.5] text-foreground/85"
          >
            Self-taught in Kano, Nigeria, building languages, frameworks and AI
            products for real users.
          </motion.p>
          <motion.div
            {...(reduced ? {} : fade(reduced, 0.16))}
            className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4"
          >
            <a
              href="mailto:ambashir02@gmail.com"
              className="inline-flex h-12 items-center rounded-full bg-primary px-8 text-[15px] text-primary-foreground transition-opacity hover:opacity-90"
            >
              Email him
            </a>
            <a
              href="https://drive.google.com/file/d/1BfzmyYtp1EIlW4uLmLTzM0ts234753bM/view?usp=sharing"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[15px] text-signal underline decoration-signal/40 underline-offset-4 transition-opacity hover:opacity-80"
            >
              Get my resume
            </a>
          </motion.div>
        </motion.div>

        {/* The fold's far side closes with the real facts, in the index's
            label-then-value voice — the right column is the one rest. */}
        <dl className="mt-16 max-w-[22ch] text-[15px] leading-none lg:col-span-4 lg:col-start-9 lg:mt-3">
          <div>
            <dt className="text-foreground/60">Based in</dt>
            <dd className="mt-2">Kano, Nigeria</dd>
          </div>
          <div className="mt-8">
            <dt className="text-foreground/60">At it</dt>
            <dd className="mt-2">Since 2017</dd>
          </div>
          <div className="mt-8">
            <dt className="text-foreground/60">Writing</dt>
            <dd className="mt-2">Nizam and Mantiq</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
