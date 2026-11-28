/* ==========================================================================
   RESUME BUTTON — "Download resume" pill with a little down arrow.
   Outline by default, fills on hover, using the section's own colors
   (--fg / --bg) so it fits anywhere. The arrow nudges down on hover and
   bounces on click. Reduced motion: no nudge, no bounce.
   ========================================================================== */
import { useRef } from 'react';
import { gsap, useGSAP } from '../../lib/gsap';
import { useMagnetic } from '../../hooks/useMagnetic';
import { isMotionOff } from '../../lib/motion';
import { contact, resumeButton as copy } from '../../data/content';
import './ResumeButton.css';

export default function ResumeButton({ className = '' }) {
  const root = useRef(null);
  const { contextSafe } = useGSAP({ scope: root });
  useMagnetic(root);

  const onClick = contextSafe(() => {
    if (isMotionOff()) return;
    gsap.fromTo(
      '.resume-button__arrow',
      { y: 0 },
      { y: 5, duration: 0.12, ease: 'power2.out', yoyo: true, repeat: 3, overwrite: true },
    );
  });

  return (
    <a
      ref={root}
      className={`resume-button ${className}`.trim()}
      href={contact.resume}
      download={copy.fileName}
      aria-label={copy.ariaLabel}
      onClick={onClick}
      data-magnetic
    >
      <span className="resume-button__inner" data-magnetic-inner>
        <span className="resume-button__label">{copy.label}</span>
        <span className="resume-button__icon" aria-hidden="true">
          <svg className="resume-button__arrow" viewBox="0 0 16 16" focusable="false">
            <path d="M8 2v10M3.5 7.5 8 12l4.5-4.5M3 14.5h10" />
          </svg>
        </span>
      </span>
    </a>
  );
}
