# Atharv Maske — Portfolio

React 19 + Vite portfolio for Atharv Maske, full stack developer & UI/UX designer.
Retro 70s groovy style. Smooth scrolling (Lenis) + GSAP ScrollTrigger animations.

## Design system (do not change)
- Colors (src/styles/tokens.css): burnt orange #D5360C, warm ivory #E6D5BD, soft black #101010.
  Small orange text on ivory uses --c-orange-ink (#B02A06) for readability.
- Fonts: Shrikhand (headings, weight 400 only), Space Mono (everything else). Self-hosted via @fontsource.
- Use the existing tokens (--step-*, --space-*, --gutter, --ease-out, etc.). No hardcoded sizes or colors.

## Color flow while scrolling
The page color lives in CSS variables --bg and --fg on :root (registered with @property so they blend).
Sections with no background show --bg. Sections change the page color with GSAP scrub, using
real hex values (not var()), the same way src/components/sections/About.jsx does:
- Hero: orange bg, ivory text
- About + Projects: ivory bg, black text (orange accents)
- Skills marquee: black strip, ivory text
- Contact / footer: orange bg, ivory text

## Code rules
- ALL text, links, projects, skills live in src/data/content.js. Never hardcode content in components.
- Import GSAP only from src/lib/gsap.js (ScrollTrigger, SplitText, useGSAP already registered).
- Every animation uses useGSAP with { scope: ref } so it cleans up properly.
- Wrap motion in gsap.matchMedia() with motionQuery() from src/lib/motion.js (it follows both the device's
  reduced-motion setting and the footer "Animations: on / off" toggle). Use isMotionOff() for one-off checks and
  the `.motion-off` class on <html> in CSS, never the prefers-reduced-motion media query directly.
  Color changes may run for everyone.
- Scroll programmatically only with useSmoothScroll().scrollTo() from src/context/SmoothScrollProvider.jsx.
  Use stop()/start() from the same hook to freeze scrolling (preloader, open menu).
- One component per section in src/components/sections/ with its own CSS file (Name.jsx + Name.css).
  Small reusable pieces go in src/components/ui/, layout pieces (nav, footer) in src/components/layout/.
- Mobile first-class: test at 390px wide and 1440px wide. No horizontal scrolling.
- Accessibility: semantic HTML, visible focus, alt text, keyboard-usable menus, aria labels.
- Use sentence case for labels, not ALL CAPS.

## Do not touch without being asked
- src/components/sections/Hero.jsx ASCII portrait effect and the fixed sun.
- The Lenis + GSAP ticker setup in SmoothScrollProvider.jsx.
- Package versions. Don't add new libraries without asking first. If one is needed, pin an exact
  version that is at least 2 weeks old.

## After every change
Run `npm run build` and fix any errors before saying you're done.
