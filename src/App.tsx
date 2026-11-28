import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import MacbookIntro, { introAlreadySeen } from './components/MacbookIntro';
import Cursor from './components/Cursor';
import { ScrollProgress } from './components/effects';
import Navbar from './sections/Navbar';
import Hero from './sections/Hero';
import About from './sections/About';
import Skills from './sections/Skills';
import Contributions from './sections/Contributions';
import Projects from './sections/Projects';
import Education from './sections/Education';
import Contact from './sections/Contact';
import Footer from './sections/Footer';
import { reducedNow, ScrollTrigger, useReducedMotion } from './lib/motion';
import { getLenis, initLenis } from './lib/lenis';

export default function App() {
  const siteRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [showIntro, setShowIntro] = useState(() => !introAlreadySeen() && !reducedNow());
  const [revealed, setRevealed] = useState(() => !showIntro);
  const handleDone = useCallback(() => { setRevealed(true); setShowIntro(false); }, []);
  const handleReveal = useCallback(() => setRevealed(true), []);

  // Lenis smooth scroll (off for reduced motion).
  useEffect(() => {
    if (reduced) return;
    return initLenis();
  }, [reduced]);

  // Hold Lenis while the intro runs; re-measure triggers once the page is live.
  useEffect(() => {
    const lenis = getLenis();
    if (showIntro) { lenis?.stop(); return; }
    lenis?.start();
    ScrollTrigger.refresh();
  }, [showIntro, reduced]);

  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main"
        className="glass fixed left-4 top-4 z-[300] -translate-y-24 rounded-full px-4 py-2 text-sm font-medium text-ink focus:translate-y-0">
        Skip to content
      </a>
      <ScrollProgress />
      <Cursor />
      <div ref={siteRef} className="site-bg overflow-x-clip">
        <Navbar />
        <main id="main" tabIndex={-1} className="outline-none">
          <Hero ready={revealed} />
          <About />
          <Skills />
          <Contributions />
          <Projects />
          <Education />
          <Contact />
        </main>
        <Footer />
      </div>
      {showIntro && <MacbookIntro siteRef={siteRef} onReveal={handleReveal} onDone={handleDone} />}
    </MotionConfig>
  );
}
