import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import HomeSheets from '@/components/v2/HomeSheets';
import Markdown from '@/components/v2/Markdown';
import ScratchReveal from '@/components/v2/ScratchReveal';
import IdeaStream from '@/components/v2/IdeaStream';
import { getMarkdownContent } from '@/lib/content';
import { getFigures, getMenu, getSite } from '@/lib/v2/data';
import portrait from '@/lib/v2/portrait-b.json';

export const metadata: Metadata = { alternates: { canonical: '/' } };

// One-screen home (docs/v2-design.md D12): painted portrait fills the page, head opens, projects pop out one at a time.
export default function Home() {
  const site = getSite();
  const figures = getFigures();
  const bio = getMarkdownContent('bio.md').replace(/[🥇🥈🥉]\s*/gu, '');
  const pages = getMenu().filter((item) => item.type === 'page');

  return (
    <div
      className="home"
      style={{ '--ratio': portrait.ratio, '--open-x': portrait.openX, '--open-y': portrait.openY } as CSSProperties}
    >
      <h1 className="visually-hidden">
        {site.site.title}
      </h1>

      <div className="stage">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="painting"
          src="/portrait/b/painting.jpg"
          alt="Oil portrait of Na LI smiling, the top of her head opened like torn paper"
          width={portrait.paintingPixels[0]}
          height={portrait.paintingPixels[1]}
          fetchPriority="high"
        />
        {/* eyes: irises slide toward the idea being popped, hovered or chosen (IdeaStream sets --look-x/--look-y) */}
        <div className="eyes" aria-hidden="true">
          {portrait.eyes.map((eye, index) => (
            <div
              key={index}
              className="eye"
              style={
                {
                  left: `${eye.left * 100}%`,
                  top: `${eye.top * 100}%`,
                  width: `${eye.width * 100}%`,
                  height: `${eye.height * 100}%`,
                  '--white': `url("/portrait/b/eye-${index}-white.png")`,
                  '--shift-x': `${eye.shiftX * 100}%`,
                  '--shift-y': `${eye.shiftY * 100}%`,
                  '--lid-top': eye.lidTop,
                  '--lid-bottom': eye.lidBottom,
                } as CSSProperties
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="iris"
                src={`/portrait/b/eye-${index}-iris.png`}
                alt=""
                style={{
                  left: `${eye.iris.left * 100}%`,
                  top: `${eye.iris.top * 100}%`,
                  width: `${eye.iris.width * 100}%`,
                  height: `${eye.iris.height * 100}%`,
                }}
              />
            </div>
          ))}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="lid"
          src="/portrait/b/lid.png"
          alt=""
          width={portrait.lidPixels[0]}
          height={portrait.lidPixels[1]}
          style={{
            left: `${portrait.lid.left * 100}%`,
            top: `${portrait.lid.top * 100}%`,
            width: `${portrait.lid.width * 100}%`,
            height: `${portrait.lid.height * 100}%`,
          }}
        />
        <IdeaStream
          ideas={figures.map(({ slug, number, title, subtitle, image }) => ({ slug, number, title, subtitle, image }))}
        />
      </div>

      <dialog className="sheet-dialog" id="info" aria-labelledby="info-title">
        <div className="sheet-dialog-inner">
          <div className="sheet-bar">
            <span className="sheet-bar-label">Info</span>
            <button type="button" className="pill pill-solid" data-close>
              Close
            </button>
          </div>
          <div className="info">
            <div>
              <h2 id="info-title" className="info-name">
                {site.site.title}
              </h2>
              <p className="info-role">Intellectual property, technology and innovation policy, and digital communication</p>
              <p className="info-pitch">
                Looking for advice on international job experience, help improving how your content is displayed, or a
                project manager? Or would you just like a chat?
              </p>
              <h3 className="info-label">Contact</h3>
              {site.social.email && (
                <ScratchReveal>
                  <a className="info-email" href={`mailto:${site.social.email}`}>
                    {site.social.email}
                  </a>
                </ScratchReveal>
              )}
              <h3 className="info-label">Elsewhere</h3>
              <ul className="info-list">
                {site.social.linkedin && (
                  <li>
                    <a href={site.social.linkedin} target="_blank" rel="noopener noreferrer">
                      LinkedIn
                    </a>
                  </li>
                )}
                {pages.map((page) => (
                  <li key={page.target}>
                    <a href={`/${page.target}/`}>{page.title}</a>
                  </li>
                ))}
              </ul>
            </div>
            <Markdown className="prose info-bio">{bio}</Markdown>
          </div>
        </div>
      </dialog>

      <HomeSheets />
    </div>
  );
}
