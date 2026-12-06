import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/**
 * The blog's body renderer: markdown in, the room's typography out. The
 * writing stays plain text in the database; this is where it becomes
 * paragraphs, headings, code, lists, links and images. Raw HTML in a post is
 * never rendered — react-markdown only knows the markdown grammar.
 */
const code = ({
  className,
  children,
  ...rest
}: { className?: string } & React.HTMLAttributes<HTMLElement>) =>
  /language-/.test(className ?? '') ? (
    <code className={`${className ?? ''} font-mono`} {...rest}>
      {children}
    </code>
  ) : (
    <code
      className="rounded bg-card px-1.5 py-0.5 font-mono text-[16px] text-foreground"
      {...rest}
    >
      {children}
    </code>
  );

export const Markdown = ({ children }: { children: string }) => (
  <div className="space-y-7">
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        p: ({ children }) => <p className="text-[18px] leading-[1.65] text-foreground/85">{children}</p>,
        h1: ({ children }) => (
          <h2 className="pt-8 font-display text-[clamp(28px,3vw,40px)] leading-[1.05] text-foreground">{children}</h2>
        ),
        h2: ({ children }) => (
          <h3 className="pt-8 font-display text-[clamp(24px,2.6vw,32px)] leading-[1.1] text-foreground">{children}</h3>
        ),
        h3: ({ children }) => (
          <h4 className="pt-6 font-display text-[22px] leading-[1.2] text-foreground">{children}</h4>
        ),
        a: ({ children, href }) => (
          <a
            href={href}
            className="text-signal underline decoration-signal/40 underline-offset-4 transition-opacity hover:opacity-80"
          >
            {children}
          </a>
        ),
        ul: ({ children }) => <ul className="ml-6 list-disc space-y-3 text-[18px] leading-[1.65] text-foreground/85">{children}</ul>,
        ol: ({ children }) => <ol className="ml-6 list-decimal space-y-3 text-[18px] leading-[1.65] text-foreground/85">{children}</ol>,
        li: ({ children }) => <li className="pl-1">{children}</li>,
        blockquote: ({ children }) => (
          <blockquote className="border-l-2 border-signal/50 pl-6 text-[18px] italic leading-[1.65] text-foreground/75">
            {children}
          </blockquote>
        ),
        pre: ({ children }) => (
          <pre className="overflow-x-auto rounded bg-card p-5 text-[15px] leading-[1.6]">{children}</pre>
        ),
        code,
        img: ({ src, alt }) => (
          <img src={typeof src === 'string' ? src : undefined} alt={alt ?? ''} className="max-w-full rounded" loading="lazy" />
        ),
        hr: () => <hr className="border-border" />,
      }}
    >
      {children}
    </ReactMarkdown>
  </div>
);
