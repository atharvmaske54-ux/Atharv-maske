/* ==========================================================================
   PROJECTS — an asymmetric, noth.in-style grid of work.
   Desktop: cards sit on a 12-column grid in a repeating tall/short pattern.
   Each frame opens from a corner, every card drifts at its own speed, the
   picture inside drifts a little more for depth, and a "View" bubble follows
   the mouse. The big W·O·R·K letters on the left flip from a stack into a
   row (and back) as you scroll through.
   Phone: a simple 6-column grid; only the corner reveal stays.
   Reduced motion: everything is shown, nothing moves.
   ========================================================================== */
import { useRef } from 'react';
import { gsap, Flip, useGSAP } from '../../lib/gsap';
import Starburst from '../ui/Starburst';
import { projects, projectsSection as copy } from '../../data/content';
import './Projects.css';

// Keep DESKTOP in sync with the 62rem media queries in Projects.css.
const DESKTOP = '(min-width: 62rem)';
const MOTION = '(prefers-reduced-motion: no-preference)';
const FINE_POINTER = '(hover: hover) and (pointer: fine)';

// Corner each frame opens from, cycling per card.
const CLIPS = ['inset(100% 100% 0% 0%)', 'inset(100% 0% 0% 100%)', 'inset(100% 0% 0% 0%)'];
// Parallax drift per card (px), cycling every 5 cards like the grid pattern.
const DRIFT = [80, -150, -100, -160, 100];
const LERP = 0.09;

const isGitHub = (url) => {
  try {
    return new URL(url).hostname.endsWith('github.com');
  } catch {
    return false;
  }
};

// The card's main link: the live site if there is one, else GitHub, else none.
const primaryLink = (project) => {
  const withUrl = project.links.filter((l) => l.url);
  return withUrl.find((l) => !isGitHub(l.url)) ?? withUrl[0] ?? null;
};

export default function Projects() {
  const root = useRef(null);
  const cursorRef = useRef(null);
  const letters = [...copy.bigWord.toUpperCase()];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add({ desktop: DESKTOP, motion: MOTION, fine: FINE_POINTER }, (ctx) => {
        const { desktop, motion, fine } = ctx.conditions;
        if (!motion) return undefined;

        const section = root.current;
        const cards = gsap.utils.toArray('.project');

        // ---- Corner reveal (desktop + phone) -----------------------------
        cards.forEach((card, i) => {
          const frame = card.querySelector('.project__frame');
          gsap.fromTo(
            frame,
            { clipPath: CLIPS[i % CLIPS.length] },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 1,
              ease: 'power4.inOut',
              scrollTrigger: { trigger: frame, start: 'top 88%', once: true },
            },
          );
        });

        if (!desktop) return undefined;

        // ---- Parallax: cards drift, pictures drift inside their frames ----
        cards.forEach((card, i) => {
          gsap.to(card, {
            y: DRIFT[i % DRIFT.length],
            ease: 'none',
            scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: 1.5 },
          });
          gsap.fromTo(
            card.querySelector('.project__inner'),
            { yPercent: -5 },
            {
              yPercent: -20,
              ease: 'none',
              scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: 3 },
            },
          );
        });

        // ---- W O R K: stacked -> one small row -> stacked -----------------
        const heading = section.querySelector('.work__heading');
        const letterEls = gsap.utils.toArray('.work__letter');
        const state = Flip.getState(letterEls);
        heading.classList.add('is-row');
        gsap
          .timeline({
            repeat: 1,
            yoyo: true,
            scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 3 },
          })
          .add(Flip.from(state, { scale: true, ease: 'none', duration: 1 }));

        // ---- Custom "View" cursor (mouse only) ----------------------------
        const cleanupCursor = fine ? setupCursor(section, cursorRef.current, cards) : null;

        return () => {
          cleanupCursor?.();
          heading.classList.remove('is-row');
          gsap.set(letterEls, { clearProps: 'all' });
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="work" className="work" aria-labelledby="work-title">
      <div className="work__inner container">
        <h2 id="work-title" className="work__heading">
          <span className="visually-hidden">{copy.title}</span>
          <span className="work__letters" aria-hidden="true">
            {letters.map((letter, i) => (
              <span key={i} className="work__letter">
                {letter}
              </span>
            ))}
          </span>
        </h2>

        <ul className="work__grid" role="list">
          {projects.map((project) => (
            <li key={project.id} className="work__item">
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      </div>

      <div ref={cursorRef} className="work__cursor" aria-hidden="true">
        <span className="work__cursor-view">{copy.cursorView}</span>
        <span className="work__cursor-soon">{copy.cursorSoon}</span>
      </div>
    </section>
  );
}

/* A circle that trails the mouse over a card (lerp on requestAnimationFrame).
   Returns a cleanup function. */
function setupCursor(section, cursor, cards) {
  const pos = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  const setX = gsap.quickSetter(cursor, 'x', 'px');
  const setY = gsap.quickSetter(cursor, 'y', 'px');
  let raf = 0;
  let visible = false;

  section.classList.add('has-cursor');
  gsap.set(cursor, { xPercent: -50, yPercent: -50, scale: 0 });

  const loop = () => {
    pos.x += (target.x - pos.x) * LERP;
    pos.y += (target.y - pos.y) * LERP;
    setX(pos.x);
    setY(pos.y);
    raf = requestAnimationFrame(loop);
  };
  const stopLoop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  const show = () => {
    if (visible) return;
    visible = true;
    if (!raf) raf = requestAnimationFrame(loop);
    gsap.to(cursor, { scale: 1, duration: 0.6, ease: 'back.out(1.8)', overwrite: 'auto' });
  };
  const hide = () => {
    if (!visible) return;
    visible = false;
    gsap.to(cursor, { scale: 0, duration: 0.35, ease: 'power2.in', overwrite: 'auto', onComplete: stopLoop });
  };

  // The small text links under a card go elsewhere, so the bubble steps aside there.
  const overTextLink = (e) => e.target.closest('.project__links');

  const onEnter = (e) => {
    cursor.dataset.label = e.currentTarget.dataset.cursor;
    target.x = e.clientX;
    target.y = e.clientY;
    if (!visible && !raf) {
      pos.x = target.x;
      pos.y = target.y;
      setX(pos.x);
      setY(pos.y);
    }
    if (!overTextLink(e)) show();
  };
  const onMove = (e) => {
    target.x = e.clientX;
    target.y = e.clientY;
    if (overTextLink(e)) hide();
    else show();
  };

  cards.forEach((card) => {
    card.addEventListener('pointerenter', onEnter);
    card.addEventListener('pointermove', onMove);
    card.addEventListener('pointerleave', hide);
  });

  return () => {
    cards.forEach((card) => {
      card.removeEventListener('pointerenter', onEnter);
      card.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerleave', hide);
    });
    stopLoop();
    gsap.killTweensOf(cursor);
    gsap.set(cursor, { clearProps: 'all' });
    section.classList.remove('has-cursor');
  };
}

function ProjectCard({ project }) {
  const titleId = `project-${project.id}-title`;
  const main = primaryLink(project);

  // Clicking anywhere on the card (except its own links) opens the main link.
  const onClick = (e) => {
    if (!main || e.target.closest('a')) return;
    window.open(main.url, '_blank', 'noopener,noreferrer');
  };

  const visual = (
    <span className="project__window">
      <span className="project__inner">
        {project.image ? (
          <img
            className="project__image"
            src={project.image.src}
            alt={project.image.alt}
            style={{
              objectPosition: project.image.position,
              objectFit: project.image.fit,
              background: project.image.background,
            }}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span className="project__placeholder" aria-hidden="true">
            <Starburst className="project__star" />
            <span className="project__ph-body">
              <span className="project__ph-title">{project.title}</span>
              <span className="project__ph-tech">{project.tech.join(' · ')}</span>
            </span>
          </span>
        )}
      </span>
    </span>
  );

  return (
    <article
      className={`project${main ? ' project--linked' : ''}`}
      data-cursor={main ? 'view' : 'soon'}
      aria-labelledby={titleId}
      onClick={onClick}
    >
      {main ? (
        // Same destination as the title link, so it is skipped by keyboard and screen readers.
        <a className="project__frame" href={main.url} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true">
          {visual}
        </a>
      ) : (
        <div className="project__frame">{visual}</div>
      )}

      <div className="project__body">
        <h3 id={titleId} className="project__title">
          {main ? (
            <a href={main.url} target="_blank" rel="noopener noreferrer">
              {project.title}
              <span className="visually-hidden"> {copy.newTab}</span>
            </a>
          ) : (
            project.title
          )}
        </h3>
        <p className="project__subtitle">
          {project.subtitle}
          {project.status === 'in-progress' && <span className="project__tag">{copy.inProgress}</span>}
        </p>

        <h4 className="visually-hidden">{copy.techLabel}</h4>
        <ul className="project__tech" role="list">
          {project.tech.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>

        <h4 className="visually-hidden">{copy.linksLabel}</h4>
        <ul className="project__links" role="list">
          {project.links.map((link) => (
            <li key={link.label}>
              {link.url ? (
                <a className="project__link" href={link.url} target="_blank" rel="noopener noreferrer">
                  {link.label}
                  <span aria-hidden="true"> ↗</span>
                  <span className="visually-hidden"> {copy.newTab}</span>
                </a>
              ) : (
                <span className="project__link project__link--soon">
                  {link.label}
                  <span className="project__soon">{copy.comingSoon}</span>
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
