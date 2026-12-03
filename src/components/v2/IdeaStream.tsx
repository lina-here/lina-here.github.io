'use client';

// Projects pop out of the opened head one at a time (docs/v2-design.md D12, D15).
// Every POP_MS a new idea pops and stays at its own spot until all are out; then the eyes wander between them.
// Ideas drift gently while they float; hover or focus pauses everything and grows the idea.
// Click: the chosen idea swells, the others fade, then its project page opens (/projects/<slug>/).
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, MouseEvent } from 'react';

export interface StreamIdea {
  slug: string;
  number: number;
  title: string;
  subtitle?: string;
  image?: string;
}

const POP_MS = 2300;
const FIRST_POP_MS = 1100; // after the lid lifts off
const WANDER_MS = 3600; // all out: eyes move to another idea
const CHOOSE_MS = 550; // swell before the project page opens
const LAND_MS = 1300; // the newest idea has settled: eyes turn to it
const GAZE_REACH_PX = 260; // idea this far from the eyes = iris at the edge
const SHAPES = ['bubble', 'cloud', 'bulb', 'card'] as const;
// One resting spot per idea, relative to the head opening, in % of the painting's width: desktop dx,dy | phone dx,dy.
// Desktop: a fan over the head, alternating sides so the eyes swing; phone: three rows above the head.
// Ideas beyond the last spot reuse spots (content has 9 projects).
const SPOTS = [
  { dx: -27, dy: -7, mdx: -16, mdy: -14 },
  { dx: 27, dy: -7, mdx: 16, mdy: -14 },
  { dx: -8, dy: -6, mdx: -5.5, mdy: -14 },
  { dx: 16, dy: -13, mdx: 12, mdy: -24 },
  { dx: -34, dy: 3, mdx: -16, mdy: -5 },
  { dx: 0, dy: -15, mdx: 0, mdy: -24 },
  { dx: 34, dy: 3, mdx: 16, mdy: -5 },
  { dx: -16, dy: -13, mdx: -12, mdy: -24 },
  { dx: 8, dy: -6, mdx: 5.5, mdy: -14 },
];

export default function IdeaStream({ ideas }: { ideas: StreamIdea[] }) {
  const [tick, setTick] = useState(-1);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);
  const [chosen, setChosen] = useState<number | null>(null);
  const router = useRouter();
  const listRef = useRef<HTMLUListElement>(null);

  // Turn the painted eyes toward an idea: --look-x/--look-y in -1..1 on the stage (see .iris).
  const lookAt = useCallback((idea: Element | null | undefined) => {
    const stage = listRef.current?.closest<HTMLElement>('.stage');
    const eyes = [...(stage?.querySelectorAll('.eye') ?? [])].map((eye) => eye.getBoundingClientRect());
    if (!stage || eyes.length === 0 || !idea) return;
    const eyeX = eyes.reduce((sum, eye) => sum + eye.left + eye.width / 2, 0) / eyes.length;
    const eyeY = eyes.reduce((sum, eye) => sum + eye.top + eye.height / 2, 0) / eyes.length;
    const box = idea.getBoundingClientRect();
    let x = (box.left + box.width / 2 - eyeX) / GAZE_REACH_PX;
    let y = (box.top + box.height / 2 - eyeY) / GAZE_REACH_PX;
    const length = Math.hypot(x, y);
    if (length > 1) [x, y] = [x / length, y / length];
    stage.style.setProperty('--look-x', x.toFixed(3));
    stage.style.setProperty('--look-y', y.toFixed(3));
  }, []);

  useEffect(() => {
    if (tick < 0 || still || paused || chosen !== null) return;
    const timer = window.setTimeout(() => lookAt(listRef.current?.lastElementChild), LAND_MS);
    return () => window.clearTimeout(timer);
  }, [tick, still, paused, chosen, lookAt]);

  const count = ideas.length;
  const done = tick >= count - 1;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStill(true);
      setTick(count - 1);
      return;
    }
    if (done || paused || chosen !== null) return;
    const timer = window.setTimeout(() => setTick((value) => value + 1), tick < 0 ? FIRST_POP_MS : POP_MS);
    return () => window.clearTimeout(timer);
  }, [tick, paused, chosen, done, count]);

  // all out: the eyes keep moving, from one idea to another
  useEffect(() => {
    if (!done || still || paused || chosen !== null) return;
    const timer = window.setInterval(() => {
      const shown = listRef.current?.children;
      if (shown && shown.length) lookAt(shown[Math.floor(Math.random() * shown.length)]);
    }, WANDER_MS);
    return () => window.clearInterval(timer);
  }, [done, still, paused, chosen, lookAt]);

  const live = Array.from({ length: Math.max(0, Math.min(tick + 1, count)) }, (_, born) => born);
  const current = ideas[Math.max(tick, 0)];
  const upNext = ideas.slice(tick + 1, tick + 4);

  const choose = (event: MouseEvent<HTMLAnchorElement>, born: number, href: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    lookAt(event.currentTarget.closest('.idea'));
    setChosen(born);
    window.setTimeout(() => router.push(href), still ? 0 : CHOOSE_MS);
  };

  const pauseProps = {
    onMouseEnter: () => setPaused(true),
    onMouseLeave: () => setPaused(false),
    onFocus: () => setPaused(true),
    onBlur: () => setPaused(false),
  };

  return (
    <>
      <ul ref={listRef} className={`ideas${paused ? ' is-paused' : ''}${still ? ' is-still' : ''}${chosen !== null ? ' has-chosen' : ''}`} aria-label="Projects popping out" {...pauseProps}>
        {live.map((born) => {
          const idea = ideas[born];
          const spot = SPOTS[born % SPOTS.length];
          const style = {
            '--dx': spot.dx,
            '--dy': spot.dy,
            '--mdx': spot.mdx,
            '--mdy': spot.mdy,
            '--rotate': `${(born % 2 ? 1 : -1) * (4 + (born % 3) * 3)}deg`,
            '--image': idea.image ? `url("${idea.image}")` : 'none',
            '--float-ms': `${5200 + (born % 4) * 900}ms`,
            '--sway': `${(born % 2 ? 1 : -1) * (5 + (born % 3) * 3)}px`,
          } as CSSProperties;
          return (
            <li
              key={born}
              className={`idea idea-${SHAPES[born % SHAPES.length]}${chosen === born ? ' is-chosen' : ''}`}
              style={style}
            >
              <a
                href={`/projects/${idea.slug}/`}
                className="idea-link"
                aria-label={idea.title}
                onClick={(event) => choose(event, born, `/projects/${idea.slug}/`)}
                onMouseEnter={(event) => lookAt(event.currentTarget.closest('.idea'))}
                onFocus={(event) => lookAt(event.currentTarget.closest('.idea'))}
              >
                <span className="idea-body" aria-hidden="true">
                  <span className="idea-rim" />
                  <span className="idea-pic" />
                </span>
              </a>
            </li>
          );
        })}
      </ul>

      <aside className="side" {...pauseProps}>
        <p className="side-hint">Ideas keep popping out of my head. Click one to see the project it became.</p>
        {done && <p className="side-label">All {count} ideas are out</p>}
        {tick >= 0 && !done && current && (
          <>
            <p className="side-label">Popping out now</p>
            <Link key={tick} className="side-now" href={`/projects/${current.slug}/`}>
              <span className="side-now-title">{current.title}</span>
              {current.subtitle && <span className="side-now-subtitle">{current.subtitle}</span>}
            </Link>
            {upNext.length > 0 && <p className="side-label">Up next</p>}
            <ol className="side-list">
              {upNext.map((idea) => (
                <li key={idea.slug}>
                  <Link href={`/projects/${idea.slug}/`}>
                    <span className="side-number">{String(idea.number).padStart(2, '0')}</span>
                    <span className="side-title">{idea.title}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </>
        )}
        <Link className="side-all" href="/projects/">
          All {count} projects
        </Link>
      </aside>
    </>
  );
}
