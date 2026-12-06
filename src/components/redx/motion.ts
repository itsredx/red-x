import type { Variants } from 'framer-motion';

/**
 * The motion layer for the dark room: light enters quickly and settles.
 * Short durations so a reveal is never caught still-dark; transforms and
 * opacity only. `once: true` keeps every entrance where it landed — content
 * never blinks back out. useReducedMotion callers pass the flag in and get
 * nothing when the viewer asked for stillness.
 */
export const rise = (
  reduced: boolean,
  delay = 0,
): { initial?: { opacity: number; y: number }; whileInView?: { opacity: number; y: number }; transition?: { duration: number; ease: number[]; delay: number }; viewport?: { once: boolean } } =>
  reduced
    ? {}
    : {
        initial: { opacity: 0, y: 14 },
        whileInView: { opacity: 1, y: 0 },
        transition: { duration: 0.4, ease: [0.22, 0.61, 0.36, 1], delay },
        viewport: { once: true },
      };

export const fade = (reduced: boolean, delay = 0) =>
  reduced
    ? {}
    : {
        initial: { opacity: 0 },
        whileInView: { opacity: 1 },
        transition: { duration: 0.5, delay },
        viewport: { once: true },
      };

export const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};

export const child: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 0.61, 0.36, 1] } },
};
