import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, FileText, MapPin } from 'lucide-react';
import { profile, roles } from '../data/content';
import { ExtLink, GithubIcon, LinkedinIcon } from '../components/ui';
import { Magnetic } from '../components/effects';
import { gsap, gradientAt, useIsMobile, useReducedMotion } from '../lib/motion';

const HeroScene = lazy(() => import('../components/HeroScene'));

/** Types, holds, deletes, and moves to the next role. */
function RotatingText({ items, run }: { items: string[]; run: boolean }) {
  const [text, setText] = useState(items[0]);
  useEffect(() => {
    if (!run) { setText(items[0]); return; }
    let i = 0, j = items[0].length, deleting = true, t = 0;
    const step = () => {
      const word = items[i];
      if (deleting) {
        j--;
        setText(word.slice(0, j));
        if (j === 0) { deleting = false; i = (i + 1) % items.length; t = window.setTimeout(step, 300); return; }
        t = window.setTimeout(step, 28);
      } else {
        j++;
        setText(items[i].slice(0, j));
        if (j === items[i].length) { deleting = true; t = window.setTimeout(step, 1800); return; }
        t = window.setTimeout(step, 60);
      }
    };
    t = window.setTimeout(step, 2200); // let the first role sit after the reveal
    return () => window.clearTimeout(t);
  }, [items, run]);
  return (
    <>
      <span className="sr-only">{items.join(', ')}</span>
      <span aria-hidden>
        {text}
        {run && <span className="caret ml-1 inline-block h-[0.9em] w-[3px] translate-y-[0.1em] rounded-full bg-cyan" />}
      </span>
    </>
  );
}

function Word({ word, colorFrom, total }: { word: string; colorFrom?: number; total?: number }) {
  return (
    <span className="mr-[0.22em] inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-top">
      {Array.from(word).map((c, i) => (
        <span key={i} data-char className="inline-block will-change-transform"
          style={colorFrom !== undefined && total ? { color: gradientAt(colorFrom + i, total) } : undefined}>
          {c}
        </span>
      ))}
    </span>
  );
}

export default function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const mobile = useIsMobile();
  const [inView, setInView] = useState(true);

  // Pause the WebGL scene when the hero is off-screen.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  // Entrance: hidden until the intro reveal starts, then a staggered split-text reveal.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const ctx = gsap.context(() => {
      const chars = gsap.utils.toArray<HTMLElement>('[data-char]');
      const fades = gsap.utils.toArray<HTMLElement>('[data-hero-fade]');
      if (!ready) {
        gsap.set(chars, { yPercent: 115, opacity: 0 });
        gsap.set(fades, { y: 24, opacity: 0 });
        return;
      }
      const tl = gsap.timeline({ delay: 0.15 });
      tl.fromTo(chars, { yPercent: 115, rotate: 8, opacity: 0 },
        { yPercent: 0, rotate: 0, opacity: 1, duration: 0.9, stagger: 0.035, ease: 'power4.out' })
        .fromTo(fades, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.09, ease: 'power3.out' }, 0.35);
      if (!mobile) {
        gsap.to(content.current, {
          yPercent: -12, opacity: 0.25, ease: 'none',
          scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
        });
      }
    }, el);
    return () => ctx.revert();
  }, [ready, reduced, mobile]);

  const nameWords = profile.name.split(' ');
  const total = profile.name.replace(/\s/g, '').length;
  let offset = 0;

  return (
    <section ref={ref} id="top" className="relative isolate overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-gradient-to-r from-violet/25 to-cyan/20 blur-3xl" />
      {!reduced && (
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-80">
          <Suspense fallback={null}>
            <HeroScene active={inView} lite={mobile} />
          </Suspense>
        </div>
      )}

      <div ref={content} className="relative mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-center px-5 pt-24 pb-24 sm:px-8">
        <p data-hero-fade className="mb-4 inline-flex items-center gap-2 text-sm text-muted">
          <MapPin size={16} className="text-cyan" /> {profile.location}
        </p>
        <h1 aria-label={`Hi, I'm ${profile.name}`} className="text-5xl font-bold leading-[1.05] sm:text-7xl md:text-8xl">
          <span aria-hidden>
            <Word word="Hi," />
            <Word word="I'm" />
            {nameWords.map((w) => {
              const node = <Word key={w} word={w} colorFrom={offset} total={total} />;
              offset += w.length;
              return node;
            })}
          </span>
        </h1>
        <p data-hero-fade className="mt-5 min-h-[1.3em] font-display text-2xl text-fg sm:text-3xl">
          <RotatingText items={roles} run={ready && !reduced} />
        </p>
        <div data-hero-fade className="mt-10 flex flex-wrap gap-3">
          <Magnetic><a href="#projects" className="btn-primary">View projects <ArrowRight size={16} /></a></Magnetic>
          <Magnetic><ExtLink href={profile.resume} className="btn-ghost"><FileText size={16} /> Resume</ExtLink></Magnetic>
          <Magnetic><ExtLink href={profile.github} className="btn-ghost" aria-label="GitHub"><GithubIcon className="h-4 w-4" /> GitHub</ExtLink></Magnetic>
          <Magnetic><ExtLink href={profile.linkedin} className="btn-ghost" aria-label="LinkedIn"><LinkedinIcon className="h-4 w-4" /> LinkedIn</ExtLink></Magnetic>
        </div>
      </div>

      <a data-hero-fade href="#about" aria-label="Scroll to About"
        className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-xs uppercase tracking-[0.25em] text-subtle hover:text-ink">
        <span className="flex h-10 w-6 justify-center rounded-full border-2 border-current pt-2">
          <span className="h-2 w-1 rounded-full bg-current [animation:wheel_1.8s_ease-in-out_infinite]" />
        </span>
        <span className="[animation:bob_1.8s_ease-in-out_infinite]">Scroll</span>
      </a>
    </section>
  );
}
