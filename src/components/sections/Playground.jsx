/* ==========================================================================
   PLAYGROUND — "The lab." Three small interactive experiments.
   No background of its own: the page stays soft black from the skills
   strip, and the contact section melts it back to orange after this.
   Each experiment pauses its own motion while off screen.
   Reduced motion: still previews, controls still work.
   ========================================================================== */
import { useRef } from 'react';
import { gsap, SplitText, useGSAP } from '../../lib/gsap';
import ShyLetters from '../lab/ShyLetters';
import StarburstMaker from '../lab/StarburstMaker';
import GravityType from '../lab/GravityType';
import { labSection as copy } from '../../data/content';
import './Playground.css';

const experiments = [
  { key: 'shy', Demo: ShyLetters },
  { key: 'starburst', Demo: StarburstMaker },
  { key: 'gravity', Demo: GravityType },
];

export default function Playground() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Heading: each word rises out of its own mask, like the other sections.
        SplitText.create('.lab__title', {
          type: 'words',
          mask: 'words',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.words, {
              yPercent: 130,
              duration: 1.2,
              stagger: 0.08,
              scrollTrigger: { trigger: '.lab__title', start: 'top 80%' },
            }),
        });

        gsap.from('.lab__card', {
          y: 60,
          opacity: 0,
          duration: 1.1,
          stagger: 0.12,
          scrollTrigger: { trigger: '.lab__grid', start: 'top 85%' },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="lab" className="lab" aria-labelledby="lab-title">
      <div className="container">
        <header className="lab__header">
          <h2 id="lab-title" className="lab__title">
            {copy.heading}
          </h2>
          <p className="lab__intro">{copy.intro}</p>
        </header>

        <ul className="lab__grid" role="list">
          {experiments.map(({ key, Demo }) => {
            const item = copy.experiments[key];
            return (
              <li key={key} className="lab__card">
                <Demo />
                <div className="lab__info">
                  <h3 className="lab__card-title">{item.title}</h3>
                  <p className="lab__card-text">{item.description}</p>
                  <p className="lab__tech">
                    <span className="visually-hidden">{copy.techLabel}: </span>
                    {item.tech.join(' · ')}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
