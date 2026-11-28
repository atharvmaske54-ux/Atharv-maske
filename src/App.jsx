import { SmoothScrollProvider } from './context/SmoothScrollProvider';
import Hero from './components/sections/Hero';
import About from './components/sections/About';
import Projects from './components/sections/Projects';
import Skills from './components/sections/Skills';
import Contact from './components/sections/Contact';

export default function App() {
  return (
    <SmoothScrollProvider>
      <a className="skip-link" href="#main">Skip to content</a>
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
