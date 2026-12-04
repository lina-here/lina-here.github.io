import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getMarkdownContent, getPageConfig } from '@/lib/content';
import { getFigures, getNavigation, slugify } from '@/lib/v2/data';
import CreditedImage from '@/components/v2/CreditedImage';
import Markdown from '@/components/v2/Markdown';
import type { CSSProperties } from 'react';
import type { BasePageConfig, CardItem, CardPageConfig, TextPageConfig } from '@/types/page';

export function generateStaticParams() {
  return getNavigation()
    .filter((item) => item.type === 'page')
    .map((item) => ({ slug: item.target }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = getPageConfig<BasePageConfig>(slug);
  if (!page) return {};
  return { title: page.title, description: page.description, alternates: { canonical: `/${slug}/` } };
}

function SheetHead({ title, description }: { title: string; description?: string }) {
  return (
    <header className="sheet-head">
      <h1 className="sheet-title">{title}</h1>
      {description && <p className="sheet-lede">{description}</p>}
    </header>
  );
}

function ProjectsSheet({ config }: { config: CardPageConfig }) {
  const figures = getFigures();
  return (
    <article className="sheet">
      <SheetHead title={config.title} description={config.description} />
      <ol className="project-list">
        {figures.map((figure) => (
          <li key={figure.slug} id={figure.slug} className="project-entry">
            <div className="project-entry-text">
              <p className="figure-number">Fig. {figure.number}</p>
              <h2 className="project-entry-title">
                <Link href={`/projects/${figure.slug}/`}>{figure.title}</Link>
              </h2>
              {figure.subtitle && <p className="figure-detail-subtitle">{figure.subtitle}</p>}
              {figure.content && <Markdown className="prose">{figure.content}</Markdown>}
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
              </dl>
              {figure.link && (
                <a className="pill pill-solid" href={figure.link} target="_blank" rel="noopener noreferrer">
                  Open {figure.title}
                </a>
              )}
            </div>
            {figure.image && (
              <CreditedImage className="project-entry-image" src={figure.image} alt={`Preview of ${figure.title}`} credit={figure.photoCredit} lazy />
            )}
          </li>
        ))}
      </ol>
    </article>
  );
}

// Gallery map (Lina 2026-12-04, art/galley ideas.png): photos pinned like postcards on a hand-drawn world map,
// each near where it happened; a thread joins a photo to its pin. Click = jump to that photo's card below.
function GalleryMap({ items }: { items: CardItem[] }) {
  const placed = items.filter((item) => item.spot && (item.image || item.images?.length));
  if (placed.length === 0) return null;
  const pins = new Map<string, [number, number]>();
  const labels = new Map<string, [number, number]>();
  for (const item of placed) {
    if (item.pin && item.place) pins.set(item.place, item.pin);
    else if (item.place && !labels.has(item.place)) labels.set(item.place, item.spot!);
  }
  return (
    <div id="gallery-map" className="gallery-map" role="group" aria-label="Where these photos were taken">
      <svg className="gallery-map-threads" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {placed
          .filter((item) => item.pin)
          .map((item) => (
            <line key={item.title} x1={item.spot![0]} y1={item.spot![1]} x2={item.pin![0]} y2={item.pin![1]} />
          ))}
      </svg>
      {[...pins].map(([place, [x, y]]) => (
        <span key={place}>
          <span className="gallery-map-pin" style={{ left: `${x}%`, top: `${y}%` }} />
          <span className="gallery-map-label" style={{ left: `${x}%`, top: `${y}%` }}>
            {place.split(',')[0]}
          </span>
        </span>
      ))}
      {[...labels].map(([place, [x, y]]) => (
        <span key={place} className="gallery-map-note" style={{ left: `${x}%`, top: `${y - 16}%` }}>
          {place}
        </span>
      ))}
      {placed.map((item, index) => (
        <a
          key={item.title}
          href={`#${slugify(item.title)}`}
          className={`gallery-map-photo${(item.images?.length ?? 1) > 1 ? ' is-stack' : ''}${item.embed ? ' is-video' : ''}`}
          style={{ left: `${item.spot![0]}%`, top: `${item.spot![1]}%`, '--tilt': `${(index % 2 ? 1 : -1) * (3 + (index % 3) * 2)}deg` } as CSSProperties}
          aria-label={`${item.title}${item.place ? `, ${item.place}` : ''}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.image ?? item.images![0]} alt="" loading="lazy" width={300} height={300} />
          {(item.images?.length ?? 1) > 1 && <span className="gallery-map-tag">{item.images!.length} photos</span>}
          {item.embed && <span className="gallery-map-tag">video</span>}
        </a>
      ))}
    </div>
  );
}

function GallerySheet({ config }: { config: CardPageConfig }) {
  return (
    <article className="sheet">
      <SheetHead title={config.title} description={config.description} />
      <GalleryMap items={config.items} />
      {/* one detail card per photo, opened by its postcard (#slug, CSS :target, works without JS); no grid below (Lina 2026-12-04) */}
      {config.items.map((item) => {
        // a video replaces the photos in its card (Lina 2026-12-04); the photo stays only as the postcard on the map
        const photos = item.embed ? [] : (item.images ?? (item.image ? [item.image] : []));
        return (
          <section key={item.title} id={slugify(item.title)} className="gallery-detail" aria-labelledby={`${slugify(item.title)}-title`}>
            <a className="gallery-detail-backdrop" href="#gallery-map" aria-label="Close" tabIndex={-1} />
            <div className="gallery-detail-card">
              <a className="gallery-detail-close pill" href="#gallery-map">
                Close
              </a>
              <div className="gallery-detail-media">
                {item.embed && (
                  <iframe className="gallery-embed" src={item.embed.src} title={item.embed.title} height={item.embed.height ?? 400} loading="lazy" />
                )}
                {photos.map((src, index) => (
                  <CreditedImage
                    key={src}
                    src={src}
                    alt={index === 0 ? item.title : `${item.title}, photo ${index + 1}`}
                    credit={index === 0 ? item.photoCredit : undefined}
                    height={1200}
                    lazy
                  />
                ))}
              </div>
              <div className="gallery-detail-text">
                {item.place && <p className="gallery-place">{item.place}</p>}
                <h2 id={`${slugify(item.title)}-title`} className="gallery-title">
                  {item.title}
                </h2>
                {item.subtitle && <p>{item.subtitle}</p>}
              </div>
            </div>
          </section>
        );
      })}
    </article>
  );
}

function TextSheet({ config }: { config: TextPageConfig }) {
  return (
    <article className="sheet">
      <SheetHead title={config.title} description={config.description} />
      {config.download_url && (
        <p className="sheet-actions-row">
          <a className="pill pill-solid" href={config.download_url}>
            {config.download_label ?? 'Download'}
          </a>
        </p>
      )}
      <Markdown className="prose prose-long">{getMarkdownContent(config.source)}</Markdown>
      {config.credentials && config.credentials.length > 0 && (
        <section className="credentials" aria-labelledby="credentials-heading">
          <h2 id="credentials-heading" className="credentials-heading">
            Certificates and diplomas
          </h2>
          <ul className="credential-list">
            {config.credentials.map((credential) => (
              <li key={credential.title + credential.date}>
                <a href={credential.document_url ?? credential.image} className="credential">
                  <span className="credential-title">{credential.title}</span>
                  <span className="credential-meta">
                    {credential.issuer}, {credential.date}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

export default async function SheetPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getPageConfig<BasePageConfig>(slug);
  if (!page) notFound();

  if (page.type === 'card' && slug === 'projects') return <ProjectsSheet config={page as CardPageConfig} />;
  if (page.type === 'card') return <GallerySheet config={page as CardPageConfig} />;
  if (page.type === 'text') return <TextSheet config={page as TextPageConfig} />;
  notFound();
}
