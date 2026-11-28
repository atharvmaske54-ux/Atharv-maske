# Atharv Maske — Portfolio

Full stack developer & UI/UX designer portfolio, built with React, Vite, GSAP and Lenis.

## Run it on your computer

You need Node.js 20 or newer (check with `node -v`).

```bash
npm install      # first time only: downloads the libraries
npm run dev      # starts the site at http://localhost:5173
```

## Build for the internet

```bash
npm run build    # creates the optimized site in /dist
npm run preview  # check the built version locally
```

Deploy: push this folder to GitHub, then import the repo on vercel.com.
Vercel detects Vite automatically, no settings needed.

## Where things live

```
src/
├── data/content.js              ← ALL your text, projects, skills, links. Edit here.
├── styles/
│   ├── tokens.css               ← colors, fonts, sizes, spacing, motion timings
│   └── global.css               ← reset, base styles, accessibility helpers
├── context/
│   └── SmoothScrollProvider.jsx ← Lenis smooth scrolling + GSAP sync
├── lib/gsap.js                  ← GSAP plugins registered once (ScrollTrigger, SplitText)
├── hooks/useReducedMotion.js    ← respects "reduce motion" device setting
├── assets/images/hero-portrait.webp ← faceless, mirrored hero photo (44 KB)
└── components/
    ├── layout/                  ← Navbar, Menu, Footer (Steps 3, 8)
    ├── sections/                ← Hero, About, Projects, Skills, Contact (Steps 4–8)
    ├── ui/                      ← small reusable pieces (buttons, links)

```

## Smooth scrolling

Smooth scrolling is on for the whole site. To tune the feel, change `lerp` in
`src/context/SmoothScrollProvider.jsx`: lower (0.06) is heavier and silkier,
higher (0.12) is snappier.

Scroll from code anywhere:

```jsx
const { scrollTo } = useSmoothScroll();
scrollTo('#work');   // to a section
scrollTo(0);         // back to top
```

## Still to add

- CodeNova live link and GitHub link
- AirSketch AI GitHub link
- GuardianX GitHub link (if public)

Search for `TODO` in `src/data/content.js`.

## Build progress

- [x] 1. Project setup
- [ ] 2. Preloader
- [ ] 3. Navbar + mobile menu
- [x] 4. Hero (Beyond The Interface.)
- [x] 5. About + scroll color change
- [ ] 6. Projects (pinned scroll)
- [ ] 7. Skills marquee
- [ ] 8. Contact + footer
- [ ] 9. Polish + deploy
