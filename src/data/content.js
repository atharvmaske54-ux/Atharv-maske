/* ==========================================================================
   ALL YOUR CONTENT LIVES HERE
   To update text, links or projects, edit this file only. The components
   read from it, so you never have to touch layout code to change words.
   Links set to null show as "coming soon" until you add them.
   ========================================================================== */

// Project screenshots (imported so Vite optimizes and fingerprints them).
import codenovaShot from '../assets/images/projects/codenova.webp';
import ecoPickupShot from '../assets/images/projects/eco-pickup.webp';
import ecoPickupLandingShot from '../assets/images/projects/eco-pickup-landing.webp';
import guardianxShot from '../assets/images/projects/guardianx.webp';
import airsketchShot from '../assets/images/projects/airsketch.webp';
import nothingShot from '../assets/images/projects/nothing-recreation.webp';

export const profile = {
  name: 'Atharv Maske',
  firstName: 'Atharv',
  lastName: 'Maske',
  role: 'Full stack developer & UI/UX designer',
  intro: 'I design and build modern web experiences, from first sketch to final code.',
  location: 'Mumbai, India',
  about: [
    "I'm a final-year Computer Engineering diploma student at Vidyalankar Polytechnic, Mumbai, working across UI/UX design and full stack development.",
    'I love building modern, user-friendly websites where creativity and technology meet.',
    "Outside of coding, I'm usually exploring new design trends or experimenting with 3D web animations.",
  ],
  education: {
    course: 'Diploma in Computer Engineering (final year)',
    institute: 'Vidyalankar Polytechnic, Wadala, Mumbai',
  },
};

/* The loading screen shown on the first visit. */
export const preloader = {
  left: 'Beyond the interface',
  right: profile.name,
};

export const contact = {
  email: 'atharvmaske54@gmail.com',
  linkedin: 'https://linkedin.com/in/atharv-vasant-maske-35349a3b4',
  github: 'https://github.com/atharvmaske54-ux',
  // Web3Forms public access key (safe to ship in the browser; it only lets
  // people send messages to your inbox).
  web3formsKey: '4186373d-c1ca-4cc6-978b-d1a32ae2ca56',
  resume: '/Atharv-Maske-Resume.pdf', // file lives in public/
};

/* The "Download resume" button (About, Contact, mobile menu). */
export const resumeButton = {
  label: 'Download resume',
  ariaLabel: "Download Atharv Maske's resume (PDF)",
  fileName: 'Atharv-Maske-Resume.pdf', // name the file saves as
};

/* Labels for the Projects section ("Selected work"). */
export const projectsSection = {
  title: 'Selected work',       // heading read by screen readers
  bigWord: 'Work',              // the big letters shown on screen, one per line
  techLabel: 'Built with',
  linksLabel: 'Links',
  comingSoon: 'Coming soon',
  inProgress: 'In progress',
  newTab: '(opens in a new tab)',
  cursorView: 'View',           // cursor bubble on cards with a link
  cursorSoon: 'Soon',           // cursor bubble on cards without a link yet
};

/* Projects
   Optional screenshot: add an `image` field to any project and it replaces
   the placeholder card. Import the file at the top of this file so Vite
   optimizes it, e.g.
     import codenovaShot from '../assets/images/projects/codenova.webp';
     ...
     image: { src: codenovaShot, alt: 'CodeNova editor with the AI mentor panel open' },
   The image is cropped to fill its frame (cards are tall or short). Use
   `position` (CSS object-position, e.g. '30% center') to choose which part
   stays in view, or `fit: 'contain'` + `background` to show the whole image
   (good for logos). Leave `image` out to keep the placeholder.
   Each card links to its first non-GitHub link (live site), or to GitHub if
   that is the only link with a url. */
export const projects = [
  {
    id: 'codenova',
    title: 'CodeNova',
    subtitle: 'AI coding platform',
    tags: ['AI', 'Developer tools', 'Web app'],
    description:
      'An AI-powered coding platform where developers write, run and understand code in the browser, with a code editor, terminal, multi-language support and an AI mentor for learning and debugging.',
    tech: ['React', 'JavaScript', 'Monaco Editor', 'Node.js', 'AI API'],
    status: 'live',
    image: { src: codenovaShot, alt: 'CodeNova home page: "Explore the coding universe with Code Nova" next to an AI engine panel with stacked robot heads', position: '4% center' },
    links: [
      { label: 'Live site', url: null }, // TODO: add deployed CodeNova URL
      { label: 'GitHub', url: null },    // TODO: add CodeNova repository
    ],
  },
  {
    id: 'eco-pickup',
    title: 'Eco Pickup',
    subtitle: 'Plant-based e-commerce store',
    tags: ['E-commerce', 'Full stack'],
    description:
      'A plant-based shopping platform with a smooth buying experience: product browsing, cart, user accounts with secure login and a Node.js backend.',
    tech: ['HTML', 'CSS', 'JavaScript', 'Node.js', 'Express', 'MongoDB', 'JWT'],
    status: 'live',
    image: { src: ecoPickupShot, alt: 'Eco Pickup store home page: "Where plants make life better" beside a tall cactus', position: '35% center' },
    links: [
      { label: 'Live site', url: 'https://eco-pick-up-e-commerce-mkr3.vercel.app/' },
      { label: 'GitHub', url: 'https://github.com/atharvmaske54-ux/Eco-PickUP-e-commerce' },
    ],
  },
  {
    id: 'eco-pickup-landing',
    title: 'Eco Pickup landing page',
    subtitle: '3D animated brand page',
    tags: ['Landing page', '3D animation', 'Frontend'],
    description:
      'A separate 3D animated landing page that introduces the Eco Pickup brand through interactive storytelling.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    status: 'live',
    image: { src: ecoPickupLandingShot, alt: 'Eco Pickup landing page: "Where every plant inspires life" over a 3D green kiosk in a park', position: '12% center' },
    links: [
      { label: 'Live site', url: 'https://eco-pickup-landing-page.vercel.app/' },
      { label: 'GitHub', url: 'https://github.com/atharvmaske54-ux/eco-pickup-landing-page' },
    ],
  },
  {
    id: 'guardianx',
    title: 'GuardianX',
    subtitle: 'Smart safety system',
    tags: ['Mobile app', 'AI', 'Safety tech'],
    description:
      'A safety and navigation app with SOS alerts, safe-route planning, risk-zone analysis, incident reporting, companion check-ins and an authority dashboard.',
    tech: ['React Native', 'Expo', 'TypeScript', 'Node.js', 'Express', 'MongoDB', 'Python', 'Flask', 'Scikit-learn'],
    status: 'in-progress',
    image: { src: guardianxShot, alt: 'GuardianX logo: a blue and green shield-shaped G and X', fit: 'contain', background: '#ffffff' },
    links: [
      { label: 'GitHub', url: null }, // TODO: add if the repository is public
    ],
  },
  {
    id: 'airsketch',
    title: 'AirSketch AI',
    subtitle: 'Hand gesture drawing',
    tags: ['AI', 'Computer vision'],
    description:
      'Draw in the air using hand gestures through a webcam. It tracks finger movements in real time and recognizes the shapes you draw.',
    tech: ['Python', 'OpenCV', 'MediaPipe', 'NumPy'],
    status: 'desktop',
    image: { src: airsketchShot, alt: 'AirSketch: a person drawing a car outline in the air in front of a webcam, turned into a finished car image', position: 'center' },
    links: [
      { label: 'GitHub', url: null }, // TODO: add AirSketch repository
    ],
  },
  {
    id: 'nothing-recreation',
    title: 'Nothing-inspired recreation',
    subtitle: 'Pixel-perfect frontend',
    tags: ['Frontend', 'Recreation'],
    description:
      'A detailed recreation of noth.in focused on visual accuracy, responsive layouts and smooth interactions, built to sharpen my frontend craft.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    status: 'live',
    image: { src: nothingShot, alt: 'Nothing-inspired recreation: the word NOTHIN’ in huge black letters on a white page', position: 'left center' },
    links: [
      { label: 'Live site', url: 'https://clone-website-nothin.vercel.app/' },
      { label: 'GitHub', url: 'https://github.com/atharvmaske54-ux/clone-website-nothin' },
    ],
  },
];

/* Skills marquee. The list is split in half: first half on the top row,
   second half on the bottom row. */
export const skillsSection = {
  title: 'Skills and tools', // heading read by screen readers
};

export const skills = [
  'UI/UX Design', 'Figma', 'Wireframing', 'Prototyping', 'HTML', 'CSS',
  'JavaScript', 'TypeScript', 'React', 'React Native', 'Node.js', 'Express',
  'MongoDB', 'Python', '3D Web Design', 'Responsive Design', 'Git', 'GitHub',
];

/* Contact section + footer. Email and social links come from `contact` above. */
export const contactSection = {
  heading: "Let's build something.",
  intro: 'Open to freelance web projects. Tell me about yours.',
  copyEmail: 'Copy email',
  copied: 'Copied!',
  copiedAnnouncement: 'Email copied', // read out by screen readers after copying
  emailLabel: 'Email me at',         // screen-reader prefix for the big email link
  linkedin: 'LinkedIn',
  github: 'GitHub',
  newTab: '(opens in a new tab)',
  backToTop: 'Back to top',
  form: {
    title: 'Send a message',     // read by screen readers as the form's name
    nameLabel: 'Your name',
    emailLabel: 'Your email',
    messageLabel: 'Your message',
    submit: 'Send message',
    sending: 'Sending...',
    success: "Thanks! I'll reply within 24 hours.",
    error: `Something went wrong. Email me directly at ${contact.email}`,
    subject: (name) => `New portfolio enquiry from ${name}`,
    fromName: 'Atharv Maske Portfolio',
    orEmail: 'Or email me directly',
  },
  copyright: `© ${new Date().getFullYear()} ${profile.name}`,
};

export const navLinks = [
  { label: 'Work', href: '#work' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

/* Navbar + mobile menu labels. */
export const navbar = {
  navLabel: 'Main',
  menuOpen: 'Menu',
  menuClose: 'Close',
  menuLabel: 'Site menu',      // screen-reader name for the full-screen menu
};

/* The scroll color flow we agreed on. Step 5 animates between these. */
export const sectionThemes = {
  hero:    { bg: 'var(--c-orange)', fg: 'var(--c-ivory)' },
  about:   { bg: 'var(--c-ivory)',  fg: 'var(--c-black)' },
  work:    { bg: 'var(--c-ivory)',  fg: 'var(--c-black)' },
  skills:  { bg: 'var(--c-black)',  fg: 'var(--c-ivory)' },
  contact: { bg: 'var(--c-orange)', fg: 'var(--c-ivory)' },
};
