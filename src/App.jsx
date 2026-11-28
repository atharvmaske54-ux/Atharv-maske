import { SmoothScrollProvider } from './context/SmoothScrollProvider';
import Preloader from './components/layout/Preloader';
import Navbar from './components/layout/Navbar';
import Hero from './components/sections/Hero';
import About from './components/sections/About';
import Projects from './components/sections/Projects';
import Skills from './components/sections/Skills';
import Playground from './components/sections/Playground';
import Contact from './components/sections/Contact';

export default function App() {
  return (
    <SmoothScrollProvider>
      <Preloader />
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      <main id="main">
        <Hero />
        <About />
        <Projects />
        <Skills />
        <Playground />
        <Contact />
      </main>
    </SmoothScrollProvider>
  );
}
