'use client';

// Opens a project "sheet" over the page when a [data-figure] link is clicked.
// Links keep a real href (/projects/#slug): no-JS and new-tab still work.
import { useCallback, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import type { Figure } from '@/lib/v2/data';

export default function FigureDialog({ figures }: { figures: Figure[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);

  const open = useCallback((next: number) => {
    setIndex(next);
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[data-figure]');
      if (!link) return;
      const found = figures.findIndex((figure) => figure.slug === link.dataset.figure);
      if (found < 0) return;
      event.preventDefault();
      open(found);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [figures, open]);

  const step = (delta: number) => {
    if (index === null) return;
    setIndex((index + delta + figures.length) % figures.length);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowRight') step(1);
    if (event.key === 'ArrowLeft') step(-1);
  };

  const figure = index === null ? null : figures[index];

  return (
    <dialog
      ref={dialogRef}
      className="figure-dialog"
      aria-labelledby="figure-dialog-title"
      onKeyDown={onKeyDown}
      onClose={() => setIndex(null)}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current?.close();
      }}
    >
      {figure && (
        <div className="figure-dialog-inner">
          <div className="sheet-bar">
            <span className="sheet-bar-label">Fig. {figure.number} of {figures.length}</span>
            <div className="sheet-actions">
              <button type="button" className="pill" onClick={() => step(-1)} aria-label="Previous project">
                Previous
              </button>
              <button type="button" className="pill" onClick={() => step(1)} aria-label="Next project">
                Next
              </button>
              <button type="button" className="pill pill-solid" onClick={() => dialogRef.current?.close()}>
                Close
              </button>
            </div>
          </div>
          <article className="figure-detail">
            <div className="figure-detail-text">
              <h2 id="figure-dialog-title" className="figure-detail-title">
                {figure.title}
              </h2>
              {figure.subtitle && <p className="figure-detail-subtitle">{figure.subtitle}</p>}
              {figure.content && (
                <div className="prose">
                  <ReactMarkdown
                    components={{
                      a: ({ href, children }) => (
                        <a href={href} target="_blank" rel="noopener noreferrer">
                          {children}
                        </a>
                      ),
                    }}
                  >
                    {figure.content}
                  </ReactMarkdown>
                </div>
              )}
              <dl className="fields fields-compact">
                {figure.date && (
                  <>
                    <dt>When</dt>
                    <dd>{figure.date}</dd>
                  </>
                )}
                {figure.tags && figure.tags.length > 0 && (
                  <>
                    <dt>Topics</dt>
                    <dd>{figure.tags.join(', ')}</dd>
                  </>
                )}
                {figure.photoCredit && (
                  <>
                    <dt>Image credit</dt>
                    <dd>{figure.photoCredit.replace(/^Credits?:\s*/i, '')}</dd>
                  </>
                )}
              </dl>
              {figure.link && (
                <a className="pill pill-solid" href={figure.link} target="_blank" rel="noopener noreferrer">
                  Open {figure.title}
                </a>
              )}
            </div>
            {figure.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="figure-detail-image" src={figure.image} alt={`Preview of ${figure.title}`} width={1600} height={900} />
            )}
          </article>
        </div>
      )}
    </dialog>
  );
}
