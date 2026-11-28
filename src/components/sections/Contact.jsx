/* ==========================================================================
   CONTACT + FOOTER — "Let's build something."
   As it arrives the page melts from soft black back to burnt orange, the
   ivory sun slowly rises behind the heading and a black starburst turns
   with the scroll. The footer sits at the bottom of the same section.
   Reduced motion: colors still change, nothing rises or turns.
   ========================================================================== */
import { useEffect, useRef, useState } from 'react';
import { gsap, SplitText, useGSAP } from '../../lib/gsap';
import { useSmoothScroll } from '../../context/SmoothScrollProvider';
import Starburst from '../ui/Starburst';
import { contact, contactSection as copy, profile } from '../../data/content';
import './Contact.css';

// Real color values (GSAP can't tween from var()).
const BLACK = '#101010';
const ORANGE = '#d5360c';
const IVORY = '#e6d5bd';

const COPIED_MS = 2000;

// Clipboard API first; old-school hidden textarea as a fallback.
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}

export default function Contact() {
  const root = useRef(null);
  const resetTimer = useRef(0);
  const [copied, setCopied] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const { scrollTo } = useSmoothScroll();

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  const onCopy = async () => {
    const ok = await copyText(contact.email);
    if (!ok) return;
    setCopied(true);
    setAnnouncement(copy.copiedAnnouncement);
    clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => {
      setCopied(false);
      setAnnouncement('');
    }, COPIED_MS);
  };

  useGSAP(
    () => {
      // ---- Page color: soft black -> burnt orange. Runs for everyone. ----
      gsap.fromTo(
        document.documentElement,
        { '--bg': BLACK, '--fg': IVORY },
        {
          '--bg': ORANGE,
          '--fg': IVORY,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'top 25%', scrub: true },
        },
      );

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Heading: each word rises out of its own mask.
        SplitText.create('.contact__title', {
          type: 'words',
          mask: 'words',
          wordsClass: 'contact__word',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.words, {
              yPercent: 130,
              duration: 1.2,
              stagger: 0.08,
              scrollTrigger: { trigger: '.contact__title', start: 'top 80%' },
            }),
        });

        // The sun rises slowly from below the horizon as the section scrolls in.
        gsap.fromTo(
          '.contact__sun',
          { yPercent: 50 },
          {
            yPercent: 0,
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top top', scrub: true },
          },
        );

        // The starburst turns with the scroll.
        gsap.fromTo(
          '.contact__star',
          { rotate: -45 },
          {
            rotate: 180,
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: true },
          },
        );
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="contact" className="contact" aria-labelledby="contact-title">
      <Starburst className="contact__star" />

      <div className="contact__main container">
        {/* The sun rises from a horizon at the heading's baseline, so it only
            ever sits behind the heading, never behind the smaller text. */}
        <div className="contact__horizon">
          <div className="contact__sun" aria-hidden="true" />
          <h2 id="contact-title" className="contact__title">
            {copy.heading}
          </h2>
        </div>
        <p className="contact__intro">{copy.intro}</p>

        <div className="contact__email-row">
          <a className="contact__email" href={`mailto:${contact.email}`}>
            <span className="visually-hidden">{copy.emailLabel} </span>
            {contact.email}
          </a>
          <button type="button" className="contact__button" onClick={onCopy}>
            {copied ? copy.copied : copy.copyEmail}
          </button>
        </div>

        <ul className="contact__social" role="list">
          {[
            { label: copy.linkedin, url: contact.linkedin },
            { label: copy.github, url: contact.github },
          ].map((link) => (
            <li key={link.label}>
              <a className="contact__link" href={link.url} target="_blank" rel="noopener noreferrer">
                {link.label}
                <span aria-hidden="true"> ↗</span>
                <span className="visually-hidden"> {copy.newTab}</span>
              </a>
            </li>
          ))}
        </ul>

        <p className="visually-hidden" aria-live="polite">
          {announcement}
        </p>
      </div>

      <footer className="contact__footer container">
        <p>{copy.copyright}</p>
        <p>{profile.location}</p>
        <button type="button" className="contact__button contact__top" onClick={() => scrollTo(0)}>
          {copy.backToTop}
          <span aria-hidden="true"> ↑</span>
        </button>
      </footer>
    </section>
  );
}
