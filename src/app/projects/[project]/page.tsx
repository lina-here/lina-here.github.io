import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import CreditedImage from '@/components/v2/CreditedImage';
import Markdown from '@/components/v2/Markdown';
import { getFigures } from '@/lib/v2/data';

// One page per project: where an idea popping out of the portrait leads (docs/v2-design.md D12).
export function generateStaticParams() {
  return getFigures().map((figure) => ({ project: figure.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ project: string }> }): Promise<Metadata> {
  const { project } = await params;
  const figure = getFigures().find((item) => item.slug === project);
  if (!figure) return {};
  return {
    title: figure.title,
    description: figure.subtitle ?? figure.content?.slice(0, 155),
    alternates: { canonical: `/projects/${figure.slug}/` },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ project: string }> }) {
  const { project } = await params;
  const figures = getFigures();
  const index = figures.findIndex((item) => item.slug === project);
  if (index < 0) notFound();
  const figure = figures[index];
  const previous = figures[(index - 1 + figures.length) % figures.length];
  const next = figures[(index + 1) % figures.length];

  return (
    <article className="sheet project-page">
      <nav className="project-page-nav" aria-label="Projects">
        <Link className="pill" href="/">
          Back to the portrait
        </Link>
        <span className="project-page-count">
          Project {figure.number} of {figures.length}
        </span>
      </nav>
      <div className="figure-detail">
        <div className="figure-detail-text">
          <h1 className="figure-detail-title">{figure.title}</h1>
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
          <CreditedImage className="figure-detail-image" src={figure.image} alt={`Preview of ${figure.title}`} credit={figure.photoCredit} />
        )}
      </div>
      {figure.stories && figure.stories.length > 0 && (
        <section className="stories" aria-labelledby="stories-title">
          <h2 id="stories-title" className="stories-heading">
            Published stories <span className="stories-count">{figure.stories.length}</span>
          </h2>
          <ul className="stories-list">
            {figure.stories.map((story) => {
              const external = /^https?:/.test(story.link);
              return (
                <li key={story.link}>
                  <a href={story.link} className="story" {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    {story.image && <CreditedImage className={`story-image${story.imageFit === 'cover' ? ' story-image-cover' : ''}`} src={story.image} alt="" credit={story.credit} width={800} height={500} lazy />}
                    <span className="stories-meta">{[story.date, story.source].filter(Boolean).join(', ')}</span>
                    <span className="stories-title">{story.title}</span>
                    {story.summary && <span className="stories-summary">{story.summary}</span>}
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <nav className="project-page-steps" aria-label="More projects">
        <Link href={`/projects/${previous.slug}/`}>
          <span className="side-label">Previous</span>
          <span className="project-page-step">{previous.title}</span>
        </Link>
        <Link href={`/projects/${next.slug}/`}>
          <span className="side-label">Next</span>
          <span className="project-page-step">{next.title}</span>
        </Link>
      </nav>
    </article>
  );
}
