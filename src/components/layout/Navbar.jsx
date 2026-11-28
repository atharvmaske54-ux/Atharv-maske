/* ==========================================================================
   NAVBAR + MOBILE MENU

   • Top of the page: sits in the hero, brand on the left, links on the right.
   • Past the hero: becomes a small fixed pill centered at the top. It slides
     away while scrolling down and comes back when scrolling up.
   • The link for the section in view is highlighted.
   • Below 760px: a "Menu" button opens a full-screen burnt orange menu.
     Focus stays inside it, Escape closes it, scrolling is frozen meanwhile.
   ========================================================================== */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap';
import { useSmoothScroll } from '../../context/SmoothScrollProvider';
import { onPreloaderDone } from '../../lib/preloader';
import { isMotionOff, motionQuery } from '../../lib/motion';
import ResumeButton from '../ui/ResumeButton';
import { useMagnetic } from '../../hooks/useMagnetic';
import { contact, contactSection, navbar, navLinks, profile } from '../../data/content';
import './Navbar.css';

const MOBILE_QUERY = '(max-width: 759.98px)';
const TOP_ZONE = 8; // px from the top where the pill turns back into the hero bar
const MENU_ID = 'site-menu';

export default function Navbar() {
  const root = useRef(null);
  const headerRef = useRef(null);
  const toggleRef = useRef(null);
  const menuRef = useRef(null);
  const menuTween = useRef(null);
  const wasOpen = useRef(false);

  const [pill, setPill] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState(null);
  const [open, setOpen] = useState(false);
  const { scrollTo, stop, start } = useSmoothScroll();
  useMagnetic(root);

  /* ---- Scroll: hero bar ↔ pill, hide on scroll down, active section ------ */
  useGSAP(
    () => {
      const hero = document.getElementById('top');

      // Runs for everyone (it changes layout, not motion).
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        refreshPriority: -1, // measure after the sections set up their own triggers
        onUpdate: (self) => {
          const y = self.scroll();
          const heroEnd = hero ? hero.offsetHeight : window.innerHeight;
          // Hysteresis: become a pill only once past the hero, and go back to
          // the hero bar only at the very top, so it never flickers in between.
          if (y <= TOP_ZONE) setPill(false);
          else if (y >= heroEnd) setPill(true);
          setHidden(self.direction === 1 && y > TOP_ZONE);
        },
      });

      navLinks.forEach(({ href }) => {
        const section = document.querySelector(href);
        if (!section) return;
        ScrollTrigger.create({
          trigger: section,
          start: 'top center',
          end: 'bottom center',
          refreshPriority: -1,
          onToggle: (self) => {
            if (self.isActive) setActive(href);
            else setActive((current) => (current === href ? null : current));
          },
        });
      });

      // Entrance: fades in as the preloader hands over, in step with the hero intro.
      const mm = gsap.matchMedia();
      mm.add(motionQuery(), () => {
        // Real elements, not a selector: the callback below runs inside the
        // preloader's GSAP context, where a selector would search the wrong place.
        const items = gsap.utils.toArray('.navbar__inner > *', root.current);
        gsap.set(items, { opacity: 0, y: 14 });
        const off = onPreloaderDone(() => {
          gsap.to(items, { opacity: 1, y: 0, duration: 0.9, stagger: 0.06, delay: 1.25, ease: 'expo.out' });
        });
        return off;
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  // Switching between hero bar and pill happens instantly (no slide), so the
  // pill never visibly travels from the hero bar's spot.
  const firstRender = useRef(true);
  useLayoutEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return undefined;
    }
    const el = headerRef.current;
    el.classList.add('navbar--instant');
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => el.classList.remove('navbar--instant'));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [pill]);

  /* ---- Mobile menu: open / close animation ------------------------------- */
  useGSAP(
    () => {
      const menu = menuRef.current;
      if (!menu) return;
      menuTween.current?.kill();

      if (open) {
        menu.hidden = false;
        menu.querySelector('a')?.focus({ preventScroll: true });
        if (isMotionOff()) {
          gsap.set([menu, '.menu__link-inner', '.menu__footer'], { clearProps: 'all' });
          return;
        }
        menuTween.current = gsap
          .timeline()
          .fromTo(menu, { yPercent: -100 }, { yPercent: 0, duration: 0.7, ease: 'power4.inOut' })
          .fromTo(
            '.menu__link-inner',
            { yPercent: 110 },
            { yPercent: 0, duration: 0.8, stagger: 0.08, ease: 'expo.out' },
            0.35,
          )
          .fromTo('.menu__footer', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6 }, 0.55);
      } else if (!menu.hidden) {
        if (isMotionOff()) {
          menu.hidden = true;
          return;
        }
        menuTween.current = gsap.to(menu, {
          yPercent: -100,
          duration: 0.6,
          ease: 'power4.inOut',
          onComplete: () => {
            menu.hidden = true;
          },
        });
      }
    },
    { scope: root, dependencies: [open] },
  );

  /* ---- Mobile menu: scroll lock, focus trap, Escape, inert page ---------- */
  useEffect(() => {
    if (!open) {
      // Only hand focus/scroll back if the menu was actually open (the
      // preloader also uses stop/start, so don't start() on first mount).
      if (wasOpen.current) {
        wasOpen.current = false;
        start();
        toggleRef.current?.focus({ preventScroll: true });
      }
      return undefined;
    }

    wasOpen.current = true;
    stop();

    const page = [document.getElementById('main'), document.querySelector('.skip-link')].filter(Boolean);
    page.forEach((el) => {
      el.inert = true;
    });

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;

      const focusables = [
        toggleRef.current,
        ...menuRef.current.querySelectorAll('a[href], button:not([disabled])'),
      ].filter(Boolean);
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const current = document.activeElement;

      if (!focusables.includes(current)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && current === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus();
      }
    };

    // Close if the screen grows past the mobile breakpoint.
    const media = window.matchMedia(MOBILE_QUERY);
    const onMedia = () => {
      if (!media.matches) setOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    media.addEventListener('change', onMedia);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      media.removeEventListener('change', onMedia);
      page.forEach((el) => {
        el.inert = false;
      });
    };
  }, [open, stop, start]);

  /* ---- Handlers ----------------------------------------------------------- */
  const onNav = (event, target) => {
    event.preventDefault();
    scrollTo(target);
  };

  const onMenuNav = (event, target) => {
    event.preventDefault();
    setOpen(false);
    start(); // unfreeze right away so the smooth scroll can run
    scrollTo(target);
  };

  const classes = [
    'navbar',
    pill && 'navbar--pill',
    pill && hidden && !open && 'navbar--hidden',
    open && 'navbar--open',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={root} className="navbar-root">
      <header ref={headerRef} className={classes}>
        <div className="navbar__inner container">
          <a href="#top" className="navbar__brand" onClick={(e) => onNav(e, 0)}>
            {profile.firstName}
          </a>

          <nav aria-label={navbar.navLabel} className="navbar__nav">
            <ul className="navbar__links">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => onNav(e, link.href)}
                    aria-current={active === link.href ? 'true' : undefined}
                    data-magnetic
                  >
                    <span data-magnetic-inner>{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <button
            ref={toggleRef}
            type="button"
            className="navbar__toggle"
            aria-expanded={open}
            aria-controls={MENU_ID}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? navbar.menuClose : navbar.menuOpen}
          </button>
        </div>
      </header>

      <div
        ref={menuRef}
        id={MENU_ID}
        className="menu"
        role="dialog"
        aria-modal="true"
        aria-label={navbar.menuLabel}
        hidden
      >
        <nav aria-label={navbar.navLabel} className="menu__nav container">
          <ul className="menu__links">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="menu__link" onClick={(e) => onMenuNav(e, link.href)}>
                  <span className="menu__link-inner">{link.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="menu__footer container">
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
          <div className="menu__social">
            <a href={contact.linkedin} target="_blank" rel="noopener noreferrer">
              {contactSection.linkedin}
              <span className="visually-hidden"> {contactSection.newTab}</span>
            </a>
            <a href={contact.github} target="_blank" rel="noopener noreferrer">
              {contactSection.github}
              <span className="visually-hidden"> {contactSection.newTab}</span>
            </a>
          </div>
          <ResumeButton className="menu__resume" />
        </div>
      </div>
    </div>
  );
}
