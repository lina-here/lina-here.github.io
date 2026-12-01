import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getMarkdownContent, getPageConfig } from '@/lib/content';
import { getFigures, getNavigation, slugify } from '@/lib/v2/data';
import Markdown from '@/components/v2/Markdown';
import type { BasePageConfig, CardPageConfig, TextPageConfig } from '@/types/page';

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
              <img className="project-entry-image" src={figure.image} alt={`Preview of ${figure.title}`} width={1600} height={900} loading="lazy" />
            )}
          </li>
        ))}
      </ol>
    </article>
  );
}

function GallerySheet({ config }: { config: CardPageConfig }) {
  return (
    <article className="sheet">
      <SheetHead title={config.title} description={config.description} />
      <ul className="gallery-grid">
        {config.items.map((item) => (
          <li key={item.title} id={slugify(item.title)} className="gallery-item">
            {item.embed ? (
              <iframe
                className="gallery-embed"
                src={item.embed.src}
                title={item.embed.title}
                height={item.embed.height ?? 400}
                loading="lazy"
              />
            ) : (
              (item.images ?? (item.image ? [item.image] : [])).map((src, index) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={src}
                  src={src}
                  alt={index === 0 ? item.title : `${item.title}, photo ${index + 1}`}
                  width={1600}
                  height={1200}
                  loading="lazy"
                />
              ))
            )}
            {!item.embed && (
              <div className="gallery-caption">
                <h2 className="gallery-title">{item.title}</h2>
                {item.subtitle && <p>{item.subtitle}</p>}
                {item.photoCredit && <p className="gallery-credit">{item.photoCredit}</p>}
              </div>
            )}
          </li>
        ))}
      </ul>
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
