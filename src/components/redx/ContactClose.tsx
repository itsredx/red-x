import { Link } from 'react-router-dom';

const rows = [
  {
    label: 'Email',
    value: (
      <a href="mailto:ambashir02@gmail.com" className="text-foreground transition-colors hover:text-signal">
        ambashir02@gmail.com
      </a>
    ),
  },
  { label: 'Phone', value: 'Available by email request' },
  { label: 'Based in', value: 'Kano, Nigeria' },
];

/**
 * Contact close: the prompt and the action on one side, the practical details
 * on the other. The field itself lives on /contact, which the prompt leads to.
 */
export default function ContactClose() {
  return (
    <section aria-label="Start a project" className="px-6 pt-16 pb-16 md:pt-24 md:pb-32">
      {/* No entrance: the close stays still, like everything else in the
          dark room once the light has been put around it. */}
      <div className="md:grid md:grid-cols-12 md:gap-x-10">
        <div className="md:col-span-5">
          <p className="max-w-[44ch] text-[22px] leading-[1.4] font-normal lg:text-[28px]">
            <span className="block text-foreground/60">The work explains itself.</span>
            <span className="block text-foreground">One message is enough.</span>
          </p>
          <Link
            to="/contact"
            className="mt-8 inline-flex h-12 items-center rounded-full bg-signal px-8 text-[15px] text-signal-foreground transition-opacity hover:opacity-90"
          >
            Start a project
          </Link>
        </div>

        <dl
          className="mt-16 space-y-8 text-[15px] md:col-span-4 md:col-start-7 md:mt-0 md:space-y-7"
        >
          {rows.map((r) => (
            <div key={r.label}>
              <dt className="text-[13px] text-muted-foreground">{r.label}</dt>
              <dd className="mt-1 text-foreground">{r.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
