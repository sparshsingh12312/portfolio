import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { gsap, reducedNow, useFinePointer, useReducedMotion } from '../lib/motion';

/* ------------------------------------------------------------------ progress */
export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const t = gsap.fromTo(bar.current, { scaleX: 0 }, {
      scaleX: 1, ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: reducedNow() ? true : 0.3 },
    });
    return () => { t.scrollTrigger?.kill(); t.kill(); };
  }, []);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]">
      <div ref={bar} className="h-full origin-left bg-gradient-to-r from-violet to-cyan will-change-transform" />
    </div>
  );
}

/* ------------------------------------------------------------------ magnetic */
export function Magnetic({ children, strength = 0.35 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || !fine || reduced) return;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3' });
    let rect = el.getBoundingClientRect();
    const enter = () => { gsap.set(el, { x: 0, y: 0 }); rect = el.getBoundingClientRect(); };
    const move = (e: MouseEvent) => {
      xTo((e.clientX - (rect.left + rect.width / 2)) * strength);
      yTo((e.clientY - (rect.top + rect.height / 2)) * strength);
    };
    const leave = () => gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.35)', overwrite: true });
    el.addEventListener('mouseenter', enter);
    el.addEventListener('mousemove', move);
    el.addEventListener('mouseleave', leave);
    return () => {
      el.removeEventListener('mouseenter', enter);
      el.removeEventListener('mousemove', move);
      el.removeEventListener('mouseleave', leave);
      gsap.set(el, { x: 0, y: 0 });
    };
  }, [fine, reduced, strength]);
  return <span ref={ref} className="inline-block will-change-transform">{children}</span>;
}

/* ------------------------------------------------------------------ tilt card */
type TiltProps = {
  children: ReactNode;
  className?: string;
  max?: number;
  /** Snap flat on click so layout animations measure an untilted box. */
  resetOnClick?: boolean;
};

/** 3D tilt + inner glow + border glow that follow the cursor (transform/opacity only). */
export function TiltCard({ children, className = '', max = 7, resetOnClick = false }: TiltProps) {
  const ref = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const edge = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const enabled = fine && !reduced;

  useEffect(() => {
    const el = ref.current, g = glow.current, b = edge.current;
    if (!enabled || !el || !g || !b) return;
    gsap.set(el, { transformPerspective: 900 });
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3' });
    const gx = gsap.quickTo([g, b], 'x', { duration: 0.25, ease: 'power3' });
    const gy = gsap.quickTo([g, b], 'y', { duration: 0.25, ease: 'power3' });
    let rect = el.getBoundingClientRect();
    const enter = (e: MouseEvent) => {
      rect = el.getBoundingClientRect();
      gsap.set([g, b], { x: e.clientX - rect.left, y: e.clientY - rect.top });
      gsap.to([g, b], { opacity: 1, duration: 0.3 });
    };
    const move = (e: MouseEvent) => {
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      rx((0.5 - py) * max * 2);
      ry((px - 0.5) * max * 2);
      gx(e.clientX - rect.left);
      gy(e.clientY - rect.top);
    };
    const leave = () => { rx(0); ry(0); gsap.to([g, b], { opacity: 0, duration: 0.4 }); };
    el.addEventListener('mouseenter', enter);
    el.addEventListener('mousemove', move);
    el.addEventListener('mouseleave', leave);
    return () => {
      el.removeEventListener('mouseenter', enter);
      el.removeEventListener('mousemove', move);
      el.removeEventListener('mouseleave', leave);
      gsap.set(el, { rotationX: 0, rotationY: 0 });
    };
  }, [enabled, max]);

  const flatten = () => {
    if (!resetOnClick || !ref.current) return;
    gsap.killTweensOf(ref.current, 'rotationX,rotationY');
    gsap.set(ref.current, { rotationX: 0, rotationY: 0 });
  };

  return (
    <div ref={ref} className={`relative will-change-transform ${className}`} onClickCapture={flatten}>
      {children}
      {enabled && (
        <>
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
            <div ref={glow} className="absolute left-0 top-0 -ml-40 -mt-40 h-80 w-80 rounded-full opacity-0 bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-violet)_16%,transparent),transparent_70%)]" />
          </div>
          <div aria-hidden className="glow-ring pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
            <div ref={edge} className="absolute left-0 top-0 -ml-28 -mt-28 h-56 w-56 rounded-full opacity-0 bg-[radial-gradient(circle,var(--color-cyan),color-mix(in_oklab,var(--color-violet)_60%,transparent)_40%,transparent_70%)]" />
          </div>
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ split lines */
/** Splits a paragraph into its rendered lines and reveals them one by one on scroll. */
export function SplitLines({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = useMemo(() => text.split(' '), [text]);
  const [lines, setLines] = useState<string[] | null>(null);
  const played = useRef(false);

  // Measure: group words by their offsetTop.
  useLayoutEffect(() => {
    if (lines || !ref.current) return;
    const spans = Array.from(ref.current.querySelectorAll<HTMLElement>('[data-w]'));
    const out: string[] = [];
    let cur: string[] = [];
    let top: number | null = null;
    spans.forEach((s, i) => {
      if (top === null || Math.abs(s.offsetTop - top) < 4) { cur.push(words[i]); top ??= s.offsetTop; }
      else { out.push(cur.join(' ')); cur = [words[i]]; top = s.offsetTop; }
    });
    if (cur.length) out.push(cur.join(' '));
    setLines(out);
  }, [lines, words]);

  // Re-measure on width change and once fonts are ready.
  useEffect(() => {
    let w = window.innerWidth;
    let t = 0;
    const onResize = () => {
      if (window.innerWidth === w) return;
      w = window.innerWidth;
      window.clearTimeout(t);
      t = window.setTimeout(() => setLines(null), 150);
    };
    window.addEventListener('resize', onResize);
    document.fonts?.ready.then(() => setLines(null));
    return () => { window.removeEventListener('resize', onResize); window.clearTimeout(t); };
  }, []);

  // Animate once.
  useLayoutEffect(() => {
    if (!lines || played.current || reducedNow() || !ref.current) return;
    const el = ref.current;
    const ctx = gsap.context(() => {
      gsap.from(el.querySelectorAll('[data-line]'), {
        yPercent: 105, opacity: 0, duration: 0.9, stagger: 0.09, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 82%', once: true, onEnter: () => { played.current = true; } },
      });
    }, el);
    return () => { if (!played.current) ctx.revert(); };
  }, [lines]);

  return (
    <p ref={ref} className={className}>
      {lines
        ? lines.map((l, i) => (
            <span key={i} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
              <span data-line className="block">{l}</span>
            </span>
          ))
        : words.map((w, i) => <span key={i} data-w>{w}{i < words.length - 1 ? ' ' : ''}</span>)}
    </p>
  );
}
