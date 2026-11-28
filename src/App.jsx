import { SmoothScrollProvider } from './context/SmoothScrollProvider';
import { useReducedMotion } from './hooks/useReducedMotion';
import Preloader from './components/layout/Preloader';
import Navbar from './components/layout/Navbar';
import Hero from './components/sections/Hero';
import About from './components/sections/About';
import Projects from './components/sections/Projects';
import Skills from './components/sections/Skills';
import Contact from './components/sections/Contact';

export default function App() {
  // Turning animations on/off rebuilds the page, so every section sets up
  // (or skips) its motion again from a clean state.
  const motionOff = useReducedMotion();

  return (
    <SmoothScrollProvider key={motionOff ? 'still' : 'moving'}>
      <Preloader />
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      <main id="main">
        <Hero />
        <About />
        <Projects />
        <Skills />
        <Contact />
      </main>
    </SmoothScrollProvider>
  );
}
