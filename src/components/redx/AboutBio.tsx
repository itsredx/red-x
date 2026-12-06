import { motion, useReducedMotion } from 'framer-motion';
import { workItems } from './data';
import { rise } from './motion';

const pythra = workItems.find((w) => w.slug === 'pythra');
const languageLink = workItems.find((w) => w.slug === 'nizam')?.link;

const bioLink =
  'text-foreground underline decoration-foreground/30 underline-offset-[6px] transition-colors hover:text-signal';

/**
 * About: portrait as drop cap. The portrait is floated at the statement's
 * start; the rest of the argument follows as ordinary body text.
 */
export function AboutBio({ heading }: { heading?: boolean }) {
  const reduced = useReducedMotion();

  return (
    <section aria-label="About Red X" className="px-6 pt-16 pb-16 md:pt-24 md:pb-28">
      <div className="grid lg:grid-cols-12 lg:gap-x-10">
        <motion.dl
          {...(reduced ? {} : rise(reduced))}
          className="order-2 mt-16 space-y-7 text-[15px] leading-[1.5] lg:order-none lg:col-span-2 lg:mt-0"
        >
          <div>
            <dt className="text-[13px] text-muted-foreground">Based in</dt>
            <dd className="text-foreground">Kano, Nigeria</dd>
          </div>
          <div>
            <dt className="text-[13px] text-muted-foreground">At it since</dt>
            <dd className="text-foreground tabular-nums">2017</dd>
          </div>
          <div>
            <dt className="text-[13px] text-muted-foreground">Reach</dt>
            <dd>
              <a
                href="mailto:ambashir02@gmail.com"
                className="text-signal transition-opacity hover:opacity-80"
              >
                ambashir02@gmail.com
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-[13px] text-muted-foreground">Resume</dt>
            <dd>
              <a
                href="https://drive.google.com/file/d/1BfzmyYtp1EIlW4uLmLTzM0ts234753bM/view?usp=sharing"
                target="_blank"
                rel="noopener noreferrer"
                className="text-signal underline decoration-signal/40 underline-offset-4 transition-opacity hover:opacity-80"
              >
                Get my resume
              </a>
            </dd>
          </div>
        </motion.dl>

        <div className="order-1 lg:order-none lg:col-span-10">
          {heading && (
            <h2 className="font-display text-[28px] text-foreground">About</h2>
          )}
          <motion.p
            {...(reduced ? {} : rise(reduced, heading ? 0.1 : 0))}
            className="max-w-[56ch] text-[clamp(22px,2.5vw,36px)] font-normal leading-[1.25] text-foreground"
          >
            <img
              src="/lovable-uploads/1766123006642.jpeg"
              alt="Ahmad Muhammad Bashir, Red X, in his Kano dress"
              className="float-left mb-[0.35em] mr-[0.6em] h-[3.6em] w-[3.6em] rounded-none object-cover object-top"
            />
            Ahmad Muhammad Bashir taught himself software in Kano, Nigeria, and
            kept at it until the programs had users. Everything here began as one
            question of his own.
          </motion.p>
          <motion.p
            {...(reduced ? {} : rise(reduced, 0.15))}
            className="mt-7 max-w-[62ch] text-[18px] leading-[1.6] text-foreground/80"
          >
            He writes{' '}
            <a
              href={languageLink}
              target="_blank"
              rel="noopener noreferrer"
              className={bioLink}
            >
              Nizam
            </a>{' '}
            and{' '}
            <a
              href={languageLink}
              target="_blank"
              rel="noopener noreferrer"
              className={bioLink}
            >
              Mantiq
            </a>
            , two programming languages that compile to native code, with an LLVM-backed
            compiler service behind them and editor tooling for VS Code and Neovim.{' '}
            <a
              href={pythra?.link}
              target="_blank"
              rel="noopener noreferrer"
              className={bioLink}
            >
              Pythra
            </a>
            , his declarative GUI framework for Python, carries builds like{' '}
            <a
              href="https://github.com/itsredx/11voice"
              target="_blank"
              rel="noopener noreferrer"
              className={bioLink}
            >
              11voice
            </a>
            , an AI conversation studio, and his AI products advise farmers, predict
            exam odds and answer from private notes.
          </motion.p>
          <motion.p
            {...(reduced ? {} : rise(reduced, 0.2))}
            className="mt-5 max-w-[62ch] text-[18px] leading-[1.6] text-foreground/60"
          >
            He studied computer software engineering from 2021 to 2023, ran WooCommerce
            builds for the apparel brand Teesical, and ships Django platforms end to end.
            He is the founder and CEO of Ribbon Seal Holdings — the parent company of{' '}
            <a
              href="https://farmwisely.com.ng"
              target="_blank"
              rel="noopener noreferrer"
              className={bioLink}
            >
              FarmWisely
            </a>
            , the farm-advice company he also runs as its CEO — and since 2024 the work
            has stretched from AI products to compilers.
          </motion.p>
        </div>
      </div>
    </section>
  );
}

const record = [
  {
    span: '2021–2023',
    title: 'Computer software engineering',
    text: 'Three years of formal study while the side projects started arriving: Python scripts, first Django apps, first deploys.',
  },
  {
    span: '2023–2024',
    title: 'Pythra',
    text: 'Created a Python GUI framework inspired by Flutter, bringing a modern, responsive experience to Python developers.',
  },
  {
    span: '2023–2024',
    title: 'Teesical',
    text: 'Custom WooCommerce work for the apparel brand: inventory management and order processing, in production.',
  },
  {
    span: '2024–2025',
    title: 'AI and data tools',
    text: 'The AI run: FarmWisely’s farm advice, WAEC Insights’ exam models, Ask My Data and the InquisiSTEM build.',
  },
  {
    span: '2025–now',
    title: 'Nizam and Mantiq',
    text: 'Two programming languages compiling to native code — an LLVM-backed compiler service behind them, editor tooling for VS Code and Neovim beside them, and daily commits still landing.',
  },
  {
    span: '2026',
    title: 'Ribbon Seal Holdings',
    text: 'Founded and leads the holding company as CEO. FarmWisely runs under it as a child company, he remains its CEO, and the year also shipped 11voice, an AI conversation studio, and gods-eye-view, live spatial intelligence on a 3D globe.',
  },
];

/** /about — the dated record, read as a table of real years. */
export function TheRecord() {
  const reduced = useReducedMotion();
  return (
    <section aria-labelledby="record-heading" className="px-6 py-24 md:py-32">
      <h2 id="record-heading" className="font-display text-[28px] text-foreground">
        The journey
      </h2>
      <ol className="mt-12 max-w-[62ch] space-y-12">
        {record.map((r) => (
          <motion.li
            key={r.title}
            {...(reduced ? {} : rise(reduced))}
            className="sm:grid sm:grid-cols-[9rem_1fr] sm:items-baseline sm:gap-x-10"
          >
            <span className="text-[14px] text-muted-foreground tabular-nums">{r.span}</span>
            <div>
              <h3 className="font-display text-[28px] leading-none text-foreground">{r.title}</h3>
              <p className="mt-3 max-w-[58ch] text-[18px] leading-[1.6] text-foreground/80">{r.text}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}
