/* ==========================================================================
   ALL YOUR CONTENT LIVES HERE
   To update text, links or projects, edit this file only. The components
   read from it, so you never have to touch layout code to change words.
   Links set to null show as "coming soon" until you add them.
   ========================================================================== */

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

export const contact = {
  email: 'atharvmaske54@gmail.com',
  linkedin: 'https://linkedin.com/in/atharv-vasant-maske-35349a3b4',
  github: 'https://github.com/atharvmaske54-ux',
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
   The image is cropped to fill its frame (cards are tall or short), so keep
   the important part near the middle. Leave `image` out to keep the placeholder.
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
    links: [
      { label: 'Live site', url: null }, // TODO: add deployed CodeNova URL
      { label: 'GitHub', url: null },    // TODO: add CodeNova repository
    ],
  },
  {
    id: 'eco-pickup',
    title: 'Eco Pickup',
    subtitle: 'E-commerce store + 3D landing page',
    tags: ['E-commerce', 'Full stack', '3D animation'],
    description:
      'A plant-based shopping platform with a smooth buying experience, plus a separate 3D animated landing page that introduces the brand through interactive storytelling.',
    tech: ['React', 'Node.js', 'MongoDB', 'JavaScript', 'CSS'],
    status: 'live',
    links: [
      { label: 'Store', url: 'https://eco-pick-up-e-commerce-mkr3.vercel.app/' },
      { label: 'Store code', url: 'https://github.com/atharvmaske54-ux/Eco-PickUP-e-commerce' },
      { label: 'Landing page', url: 'https://eco-pickup-landing-page.vercel.app/' },
      { label: 'Landing code', url: 'https://github.com/atharvmaske54-ux/eco-pickup-landing-page' },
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
  copyright: `© ${new Date().getFullYear()} ${profile.name}`,
};

export const navLinks = [
  { label: 'Work', href: '#work' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

/* The scroll color flow we agreed on. Step 5 animates between these. */
export const sectionThemes = {
  hero:    { bg: 'var(--c-orange)', fg: 'var(--c-ivory)' },
  about:   { bg: 'var(--c-ivory)',  fg: 'var(--c-black)' },
  work:    { bg: 'var(--c-ivory)',  fg: 'var(--c-black)' },
  skills:  { bg: 'var(--c-black)',  fg: 'var(--c-ivory)' },
  contact: { bg: 'var(--c-orange)', fg: 'var(--c-ivory)' },
};
