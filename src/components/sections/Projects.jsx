/* ==========================================================================
   PROJECTS — "Selected work."
   Desktop: the section pins and the projects take turns on stage as you
   scroll — text on the left, a big framed card on the right, with a live
   "01 / 05" counter and a thin progress bar.
   Phone (and reduced motion): no pinning, just a calm stack of cards.
   The page stays ivory here; About already set the color.
   ========================================================================== */
import { useCallback, useRef, useState } from 'react';
import { gsap, SplitText, useGSAP } from '../../lib/gsap';
import { useSmoothScroll } from '../../context/SmoothScrollProvider';
import Starburst from '../ui/Starburst';
import { projects, projectsSection as copy } from '../../data/content';
import './Projects.css';

// Keep in sync with the "pinned" media query in Projects.css.
const WIDE = '(min-width: 64rem) and (min-height: 40rem)';
const MOTION = '(prefers-reduced-motion: no-preference)';

const pad = (n) => String(n).padStart(2, '0');

export default function Projects() {
  const root = useRef(null);
  const pinTrigger = useRef(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const { scrollTo } = useSmoothScroll();
  const total = projects.length;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add({ wide: WIDE, motion: MOTION }, (ctx) => {
        const { wide, motion } = ctx.conditions;
        if (!motion) return undefined;

        const items = gsap.utils.toArray('.project');
        const infos = items.map((el) => el.querySelector('.project__info'));
        const frames = items.map((el) => el.querySelector('.project__frame'));

        // Heading: words rise out of their masks, like About.
        SplitText.create('.projects__title', {
          type: 'words',
          mask: 'words',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.words, {
              yPercent: 110,
              duration: 1.2,
              stagger: 0.07,
              scrollTrigger: { trigger: '.projects__title', start: 'top 85%' },
            }),
        });

        // The starbursts keep turning as you move through the section.
        gsap.fromTo(
          '.project__star',
          { rotate: -60 },
          {
            rotate: 160,
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );

        if (!wide) {
          // Phone / tablet: each card rises in as it arrives.
          items.forEach((el) => {
            gsap.from([el.querySelector('.project__visual'), el.querySelector('.project__info')], {
              y: 60,
              opacity: 0,
              duration: 1.1,
              stagger: 0.12,
              scrollTrigger: { trigger: el, start: 'top 82%' },
            });
          });
          return undefined;
        }

        // ---- Desktop: pin and swap projects one by one -------------------
        // Project i is fully on stage at timeline time i (label "p{i}").
        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: {
            trigger: '.projects__pin',
            start: 'top top',
            end: () => `+=${(total - 1) * window.innerHeight}`,
            pin: true,
            scrub: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
          onUpdate: () => {
            const next = gsap.utils.clamp(0, total - 1, Math.floor(tl.time() + 0.25));
            if (next !== activeRef.current) {
              activeRef.current = next;
              setActive(next);
            }
          },
        });

        tl.addLabel('p0', 0);
        tl.fromTo('.projects__bar', { scaleX: 1 / total }, { scaleX: 1, duration: total - 1, ease: 'none' }, 0);

        for (let i = 1; i < total; i += 1) {
          const at = i - 0.5;
          tl.to(infos[i - 1], { opacity: 0, y: -40, duration: 0.25, ease: 'power2.in' }, at)
            .to(
              frames[i - 1],
              { opacity: 0, yPercent: -12, rotate: -5, scale: 0.94, duration: 0.3, ease: 'power2.in' },
              at,
            )
            .fromTo(
              frames[i],
              { opacity: 0, yPercent: 16, rotate: 5, scale: 0.92 },
              { opacity: 1, yPercent: 0, rotate: 0, scale: 1, duration: 0.35, ease: 'power2.out' },
              at + 0.15,
            )
            .fromTo(infos[i], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out' }, at + 0.25)
            .addLabel(`p${i}`, i);
        }
        // A short rest on the last project before the pin releases.
        tl.set({}, {}, total - 1 + 0.3);

        pinTrigger.current = tl.scrollTrigger;

        return () => {
          pinTrigger.current = null;
          activeRef.current = 0;
          setActive(0);
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  // Keyboard users: tabbing to a link in another project scrolls that
  // project onto the stage, so focus never lands on something invisible.
  const onFocus = useCallback(
    (event) => {
      const st = pinTrigger.current;
      const item = event.target.closest('[data-index]');
      if (!st || !item) return;
      const index = Number(item.dataset.index);
      if (index !== activeRef.current) scrollTo(st.labelToScroll(`p${index}`));
    },
    [scrollTo],
  );

  return (
    <section ref={root} id="work" className="projects" aria-labelledby="projects-title">
      <div className="projects__pin container">
        <header className="projects__head">
          <h2 id="projects-title" className="projects__title">
            {copy.title}
          </h2>
          <p className="projects__count" aria-hidden="true">
            <span className="projects__current">{pad(active + 1)}</span> / {pad(total)}
          </p>
          <div className="projects__progress" aria-hidden="true">
            <span className="projects__bar" />
          </div>
        </header>

        <div className="projects__list" onFocus={onFocus}>
          {projects.map((project, i) => (
            <ProjectCard key={project.id} project={project} index={i} total={total} active={i === active} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ProjectCard({ project, index, total, active }) {
  const titleId = `project-${project.id}-title`;

  return (
    <article
      className={`project${active ? ' is-active' : ''}`}
      data-index={index}
      aria-labelledby={titleId}
    >
      <div className="project__info">
        <p className="project__num" aria-hidden="true">
          {pad(index + 1)} / {pad(total)}
        </p>
        <h3 id={titleId} className="project__title">
          {project.title}
        </h3>
        <p className="project__subtitle">
          {project.subtitle}
          {project.status === 'in-progress' && <span className="project__tag">{copy.inProgress}</span>}
        </p>
        <p className="project__desc">{project.description}</p>

        <h4 className="project__label">{copy.techLabel}</h4>
        <ul className="project__tech">
          {project.tech.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>

        <h4 className="visually-hidden">{copy.linksLabel}</h4>
        <ul className="project__links">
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

      <div className="project__visual">
        <div className="project__frame">
          {project.image ? (
            <img
              className="project__image"
              src={project.image.src}
              alt={project.image.alt}
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="project__placeholder" aria-hidden="true">
              <Starburst className="project__star" />
              <span className="project__ph-title">{project.title}</span>
              <span className="project__ph-tech">{project.tech.join(' · ')}</span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
