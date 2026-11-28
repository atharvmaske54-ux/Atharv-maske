/* ==========================================================================
   CONTACT + FOOTER — "Let's build something."
   As it arrives the page melts from soft black back to burnt orange, the
   ivory sun slowly rises behind the heading and a black starburst turns
   with the scroll. The footer sits at the bottom of the same section.
   Reduced motion: colors still change, nothing rises or turns.
   ========================================================================== */
import { useEffect, useRef, useState } from 'react';
import { gsap, SplitText, useGSAP } from '../../lib/gsap';
import { motionQuery } from '../../lib/motion';
import { useSmoothScroll } from '../../context/SmoothScrollProvider';
import Starburst from '../ui/Starburst';
import ResumeButton from '../ui/ResumeButton';
import { useMagnetic } from '../../hooks/useMagnetic';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { setMotionEnabled } from '../../lib/motion';
import { contact, contactSection as copy, profile } from '../../data/content';
import './Contact.css';

// Real color values (GSAP can't tween from var()).
const BLACK = '#101010';
const ORANGE = '#d5360c';
const IVORY = '#e6d5bd';

const COPIED_MS = 2000;
const WEB3FORMS_URL = 'https://api.web3forms.com/submit';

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
  const [formStatus, setFormStatus] = useState('idle'); // idle | sending | success | error
  const { scrollTo } = useSmoothScroll();
  const motionOff = useReducedMotion();
  const form = copy.form;
  useMagnetic(root);

  // Web3Forms: FormData from the form + access key, POSTed as multipart.
  const onSubmit = async (event) => {
    event.preventDefault();
    const formEl = event.currentTarget;
    const data = new FormData(formEl);
    data.append('access_key', contact.web3formsKey);
    data.set('subject', form.subject(String(data.get('name') || '').trim()));

    setFormStatus('sending');
    try {
      const response = await fetch(WEB3FORMS_URL, { method: 'POST', body: data });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Request failed');
      formEl.reset();
      setFormStatus('success');
    } catch {
      setFormStatus('error');
    }
  };

  const statusText =
    formStatus === 'success' ? form.success : formStatus === 'error' ? form.error : '';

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
      mm.add(motionQuery(), () => {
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

        <form className="contact__form" onSubmit={onSubmit} aria-label={form.title}>
          <input type="hidden" name="subject" value={form.subject('')} />
          <input type="hidden" name="from_name" value={form.fromName} />
          {/* Honeypot: hidden from people, bots tick it and get rejected. */}
          <input
            type="checkbox"
            name="botcheck"
            className="contact__botcheck"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />

          <div className="contact__field">
            <label htmlFor="contact-name">{form.nameLabel}</label>
            <input id="contact-name" name="name" type="text" autoComplete="name" required />
          </div>
          <div className="contact__field">
            <label htmlFor="contact-email">{form.emailLabel}</label>
            <input id="contact-email" name="email" type="email" autoComplete="email" required />
          </div>
          <div className="contact__field">
            <label htmlFor="contact-message">{form.messageLabel}</label>
            <textarea id="contact-message" name="message" rows={5} required />
          </div>

          <button
            type="submit"
            className="contact__button contact__submit"
            disabled={formStatus === 'sending'}
            data-magnetic
          >
            <span data-magnetic-inner>{formStatus === 'sending' ? form.sending : form.submit}</span>
          </button>

          <p className={`contact__status contact__status--${formStatus}`} aria-live="polite">
            {statusText}
          </p>
        </form>

        <p className="contact__or">{form.orEmail}</p>

        <div className="contact__email-row">
          <a className="contact__email" href={`mailto:${contact.email}`}>
            <span className="visually-hidden">{copy.emailLabel} </span>
            {contact.email}
          </a>
          <button type="button" className="contact__button" onClick={onCopy} data-magnetic>
            <span data-magnetic-inner>{copied ? copy.copied : copy.copyEmail}</span>
          </button>
          <ResumeButton className="contact__resume" />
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
        <button
          type="button"
          className="contact__button contact__motion"
          aria-pressed={!motionOff}
          onClick={() => setMotionEnabled(motionOff)}
        >
          {copy.animations}: {motionOff ? copy.animationsOff : copy.animationsOn}
        </button>
        <button type="button" className="contact__button contact__top" onClick={() => scrollTo(0)} data-magnetic>
          <span data-magnetic-inner>
            {copy.backToTop}
            <span aria-hidden="true"> ↑</span>
          </span>
        </button>
      </footer>
    </section>
  );
}
