import ReactMarkdown from 'react-markdown';

const isExternal = (href?: string) => !!href && /^https?:\/\//.test(href);

/** Server-rendered markdown; external links open in a new tab. */
export default function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={className}>
      <ReactMarkdown
        components={{
          // Page title is the sheet's h1; markdown headings sit one level below.
          h1: ({ children: text }) => <h2>{text}</h2>,
          h2: ({ children: text }) => <h3>{text}</h3>,
          h3: ({ children: text }) => <h4>{text}</h4>,
          a: ({ href, children: label }) =>
            isExternal(href) ? (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {label}
              </a>
            ) : (
              <a href={href}>{label}</a>
            ),
          // eslint-disable-next-line @next/next/no-img-element
          img: ({ src, alt }) => <img src={typeof src === 'string' ? src : undefined} alt={alt ?? ''} loading="lazy" />,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
