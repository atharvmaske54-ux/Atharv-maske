/* ==========================================================================
   ABOUT — "The face behind the interface."
   The hero hides your face; this section reveals it. As it scrolls in, the
   whole page melts from burnt orange into warm ivory and the text darkens
   to soft black. Scrolling back up melts it back to orange.
   ========================================================================== */
import { useRef } from 'react';
import { gsap, SplitText, useGSAP } from '../../lib/gsap';
import { motionQuery } from '../../lib/motion';
import Starburst from '../ui/Starburst';
import ResumeButton from '../ui/ResumeButton';
import { profile, projects } from '../../data/content';
import portrait from '../../assets/images/profile.webp';
import './About.css';

// Real color values (GSAP blends between these; CSS variables can't be tweened from var()).
const ORANGE = '#d5360c';
const IVORY = '#e6d5bd';
const BLACK = '#101010';

export default function About() {
  const root = useRef(null);

  const building = projects.find((p) => p.status === 'in-progress');
  const details = [
    { term: 'Studying', value: `${profile.education.course}, ${profile.education.institute}` },
    { term: 'Based in', value: profile.location },
    building && { term: 'Currently building', value: `${building.title}, a ${building.subtitle.toLowerCase()}` },
    { term: 'Open to', value: 'Freelance web projects' },
  ].filter(Boolean);

  useGSAP(
    () => {
      // ---- The "wow" moment: page color melts from orange to ivory. --------
      // Color change isn't movement, so it runs for everyone.
      gsap.fromTo(
        document.documentElement,
        { '--bg': ORANGE, '--fg': IVORY },
        {
          '--bg': IVORY,
          '--fg': BLACK,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'top 25%', scrub: true },
        },
      );

      const mm = gsap.matchMedia();
      mm.add(motionQuery(), () => {
        // Heading: each word rises out of its own mask.
        SplitText.create('.about__title', {
          type: 'words',
          mask: 'words',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.words, {
              yPercent: 110,
              duration: 1.2,
              stagger: 0.07,
              ease: 'expo.out',
              scrollTrigger: { trigger: '.about__title', start: 'top 80%' },
            }),
        });

        // Your story fills in word by word as you scroll, like reading along.
        SplitText.create('.about__story', {
          type: 'words',
          autoSplit: true,
          onSplit: (self) =>
            gsap.fromTo(
              self.words,
              { opacity: 0.14 },
              {
                opacity: 1,
                stagger: 0.1,
                ease: 'none',
                scrollTrigger: { trigger: '.about__story', start: 'top 78%', end: 'bottom 50%', scrub: true },
              },
            ),
        });

        // The arch opens upward like a curtain, the photo settles inside it.
        gsap.fromTo(
          '.about__arch',
          { clipPath: 'inset(100% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: { trigger: '.about__figure', start: 'top 90%', end: 'top 35%', scrub: true },
          },
        );
        gsap.fromTo(
          '.about__photo',
          { yPercent: 14, scale: 1.08 },
          {
            yPercent: 0,
            scale: 1,
            ease: 'none',
            scrollTrigger: { trigger: '.about__figure', start: 'top bottom', end: 'bottom 40%', scrub: true },
          },
        );

        // The starburst from the hero comes back, still turning.
        gsap.fromTo(
          '.about__star',
          { rotate: -90 },
          {
            rotate: 120,
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="about" className="about" aria-labelledby="about-title">
      <div className="container">
        <h2 id="about-title" className="about__title">
          The face behind the interface.
        </h2>

        <div className="about__grid">
          <figure className="about__figure">
            <div className="about__arch">
              <img
                className="about__photo"
                src={portrait}
                alt={`${profile.name} in a black suit and round sunglasses, smiling`}
                width="934"
                height="1244"
                loading="lazy"
                decoding="async"
              />
            </div>
            <Starburst className="about__star" />
          </figure>

          <div className="about__content">
            <p className="about__story">{profile.about.join(' ')}</p>

            <dl className="about__details">
              {details.map((d) => (
                <div key={d.term} className="about__detail">
                  <dt>{d.term}</dt>
                  <dd>{d.value}</dd>
                </div>
              ))}
            </dl>

            <ResumeButton className="about__resume" />
          </div>
        </div>
      </div>
    </section>
  );
}
