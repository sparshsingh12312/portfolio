import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { navLinks, profile } from '../data/content';
import { ExtLink } from '../components/ui';
import ThemeToggle from '../components/ThemeToggle';
import { gsap, ScrollTrigger, reducedNow } from '../lib/motion';
import { lockScroll, scrollToHash } from '../lib/lenis';

export default function Navbar() {
  const pill = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const openRef = useRef(false);
  openRef.current = open;

  // Hide on scroll down, show on scroll up; track the active section.
  useEffect(() => {
    let hidden = false;
    const setHidden = (h: boolean) => {
      if (h === hidden) return;
      hidden = h;
      gsap.to(pill.current, { yPercent: h ? -180 : 0, duration: reducedNow() ? 0 : 0.4, ease: h ? 'power2.in' : 'power3.out' });
    };
    const main = ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: (self) => {
        const y = self.scroll();
        if (openRef.current || y < 120) setHidden(false);
        else setHidden(self.direction === 1);
        if (y < window.innerHeight * 0.4) setActive('');
      },
    });
    const sections = navLinks.map((l) =>
      ScrollTrigger.create({
        trigger: l.href, start: 'top 45%', end: 'bottom 45%',
        onToggle: (self) => { if (self.isActive) setActive(l.href); },
      }),
    );
    return () => { main.kill(); sections.forEach((s) => s.kill()); };
  }, []);

  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => { lockScroll(false); window.removeEventListener('keydown', esc); };
  }, [open]);

  const go = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setOpen(false);
    // let the overlay's scroll lock release first
    requestAnimationFrame(() => scrollToHash(href));
  };

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-3">
        <div ref={pill}
          className="glass glass-blur pointer-events-auto relative flex w-full max-w-5xl items-center justify-between gap-2 rounded-full py-1.5 pl-5 pr-1.5 will-change-transform">
          <a href="#top" onClick={(e) => go(e, '#top')} className="font-display text-lg font-bold text-ink">
            {profile.name.split(' ')[0]}<span className="gradient-text">.</span>
          </a>

          <ul className="well hidden items-center rounded-full p-1 lg:flex">
            {navLinks.map((l) => (
              <li key={l.href} className="relative">
                <a href={l.href} onClick={(e) => go(e, l.href)}
                  className={`relative z-10 block rounded-full px-3.5 py-1.5 text-sm transition-colors ${active === l.href ? 'text-ink' : 'text-muted hover:text-ink'}`}>
                  {l.label}
                </a>
                {active === l.href && (
                  <motion.span layoutId="nav-active" transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="glass absolute inset-0 rounded-full" />
                )}
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <ExtLink href={profile.resume} className="btn-primary hidden !px-4 !py-2 lg:inline-flex">Resume</ExtLink>
            <button
              className="glass relative flex h-9 w-9 items-center justify-center rounded-full lg:hidden"
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
            >
              <motion.span className="absolute h-[2px] w-4 rounded-full bg-ink" animate={open ? { rotate: 45, y: 0 } : { rotate: 0, y: -4 }} />
              <motion.span className="absolute h-[2px] w-4 rounded-full bg-ink" animate={open ? { rotate: -45, y: 0 } : { rotate: 0, y: 4 }} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.nav
            key="overlay"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { delay: 0.15 } }}
            className="fixed inset-0 z-40 flex flex-col justify-center bg-bg/80 px-8 backdrop-blur-2xl lg:hidden"
          >
            <motion.ul initial="hidden" animate="show" exit="hidden"
              variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } }, hidden: { transition: { staggerChildren: 0.03, staggerDirection: -1 } } }}
              className="space-y-2">
              {navLinks.map((l) => (
                <motion.li key={l.href} className="overflow-hidden"
                  variants={{ hidden: { y: '110%', opacity: 0 }, show: { y: '0%', opacity: 1, transition: { ease: [0.22, 1, 0.36, 1], duration: 0.5 } } }}>
                  <a href={l.href} onClick={(e) => go(e, l.href)}
                    className={`block font-display text-4xl font-bold ${active === l.href ? 'gradient-text' : 'text-ink'}`}>
                    {l.label}
                  </a>
                </motion.li>
              ))}
              <motion.li variants={{ hidden: { y: 20, opacity: 0 }, show: { y: 0, opacity: 1 } }} className="pt-6">
                <ExtLink href={profile.resume} className="btn-primary">Resume</ExtLink>
              </motion.li>
            </motion.ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
