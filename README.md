# Atharv Maske — Portfolio

Full stack developer & UI/UX designer portfolio, built with React, Vite, GSAP and Lenis.
Retro 70s style: burnt orange, warm ivory and soft black, Shrikhand + Space Mono.

## Run it on your computer

You need Node.js 24 (22.12 or newer also works; check with `node -v`).

```bash
npm install      # first time only: downloads the libraries
npm run dev      # starts the site at http://localhost:5173
```

## Build for the internet

```bash
npm run build    # creates the optimized site in /dist
npm run preview  # check the built version locally
```

## Deploy to Vercel (from GitHub)

1. Push this folder to a GitHub repository.
2. Go to vercel.com, sign in with GitHub, click **Add New → Project**.
3. Pick the repository and click **Import**. Vercel detects Vite by itself
   (build command `npm run build`, output folder `dist`). Node 24.x is picked
   up from `engines` in package.json. Click **Deploy**.
4. When it's live, copy your address (for example `https://your-name.vercel.app`)
   and replace the placeholder `https://atharvmaske-portfolio.vercel.app` in:
   - `index.html` (canonical link, og:url, og:image, twitter:image)
   - `public/robots.txt`
   - `public/sitemap.xml`
   Commit and push: Vercel redeploys automatically on every push.

## Where things live

```
index.html                       ← page title, description, share-preview (og) tags
public/
├── Atharv-Maske-Resume.pdf      ← the resume behind every "Download resume" button
├── og-image.png                 ← 1200x630 picture shown when the link is shared
├── robots.txt, sitemap.xml      ← for search engines
└── favicon.svg
src/
├── data/content.js              ← ALL your text, projects, skills, links. Edit here.
├── styles/
│   ├── tokens.css               ← colors, fonts, sizes, spacing, motion timings
│   └── global.css               ← reset, base styles, accessibility helpers
├── context/
│   └── SmoothScrollProvider.jsx ← Lenis smooth scrolling + GSAP sync
├── lib/
│   ├── gsap.js                  ← GSAP plugins registered once
│   ├── motion.js                ← animations on/off (device setting + footer toggle)
│   └── preloader.js             ← shows the preloader once per visit, tells the hero when it's done
├── hooks/
│   ├── useReducedMotion.js      ← true when animations are off
│   └── useMagnetic.js           ← magnetic hover for buttons and nav links
├── assets/images/               ← hero portrait, About photo, projects/ screenshots
└── components/
    ├── layout/                  ← Preloader, Navbar (with the mobile menu)
    ├── sections/                ← Hero, About, Projects, Skills, Contact (+ footer)
    └── ui/                      ← Starburst, WarpText, ResumeButton
```

## Common edits

- **Text, links, projects, skills:** `src/data/content.js` only.
- **Project screenshot:** save it in `src/assets/images/projects/`, import it at the
  top of `content.js` and add `image: { src, alt, position }` to the project.
  `position` picks which part shows in the card (e.g. `'30% center'`).
- **Resume:** replace `public/Atharv-Maske-Resume.pdf` (keep the name).
- **Contact form:** sends through Web3Forms with the key in `contact.web3formsKey`.

## Animations

- The footer button **Animations: on / off** turns off smooth scrolling, magnetic
  buttons and every GSAP animation (everything shows in its final state). The page
  colors still change while scrolling. The choice is remembered in the browser.
- By default it follows the device's "reduce motion" setting.
- Smooth scrolling feel: change `lerp` in `src/context/SmoothScrollProvider.jsx`
  (0.06 heavier, 0.12 snappier).

## Still to add

- CodeNova live link and GitHub link
- AirSketch AI GitHub link
- GuardianX GitHub link (if public)

Search for `TODO` in `src/data/content.js`.

## Build progress

- [x] 1. Project setup
- [x] 2. Preloader
- [x] 3. Navbar + mobile menu
- [x] 4. Hero (Beyond The Interface.)
- [x] 5. About + scroll color change
- [x] 6. Projects (screenshots, asymmetric grid)
- [x] 7. Skills marquee
- [x] 8. Contact + footer (Web3Forms form, resume download)
- [x] 9. Polish + launch prep (animations toggle, responsive pass, sharing image, SEO files)
