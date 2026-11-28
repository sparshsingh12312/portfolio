import { useEffect, useRef } from 'react';
import { gsap, useFinePointer, useReducedMotion } from '../lib/motion';

const INTERACTIVE = 'a, button, [role="button"], label, summary';
const TEXT = 'input, textarea, select';

/** Dot + trailing ring. Desktop (fine pointer) only; off for reduced motion. */
export default function Cursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const enabled = fine && !reduced;
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled || !dot.current || !ring.current || !fill.current) return;
    const d = dot.current, r = ring.current, f = fill.current;
    const html = document.documentElement;
    html.classList.add('has-cursor');

    gsap.set([d, r], { xPercent: -50, yPercent: -50, opacity: 0 });
    const dx = gsap.quickTo(d, 'x', { duration: 0.08, ease: 'power3' });
    const dy = gsap.quickTo(d, 'y', { duration: 0.08, ease: 'power3' });
    const rx = gsap.quickTo(r, 'x', { duration: 0.4, ease: 'power3' });
    const ry = gsap.quickTo(r, 'y', { duration: 0.4, ease: 'power3' });

    let visible = false;
    let mode: 'idle' | 'hover' | 'text' = 'idle';

    const setMode = (next: typeof mode) => {
      if (next === mode) return;
      mode = next;
      gsap.to(r, { scale: next === 'hover' ? 2.3 : 1, opacity: next === 'text' ? 0 : 1, duration: 0.35, ease: 'power3.out' });
      gsap.to(f, { opacity: next === 'hover' ? 1 : 0, duration: 0.25 });
      gsap.to(d, { scale: next === 'idle' ? 1 : 0, duration: 0.2 });
    };

    const move = (e: MouseEvent) => {
      if (!visible) {
        visible = true;
        gsap.set([d, r], { x: e.clientX, y: e.clientY });
        gsap.to(d, { opacity: 1, duration: 0.2 });
        gsap.to(r, { opacity: mode === 'text' ? 0 : 1, duration: 0.2 });
      }
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
    };
    const over = (e: MouseEvent) => {
      const t = e.target as Element | null;
      if (t?.closest?.(TEXT)) setMode('text');
      else if (t?.closest?.(INTERACTIVE)) setMode('hover');
      else setMode('idle');
    };
    const leave = () => { visible = false; gsap.to([d, r], { opacity: 0, duration: 0.2 }); };
    const down = () => gsap.to(r, { scale: mode === 'hover' ? 1.9 : 0.75, duration: 0.15 });
    const up = () => gsap.to(r, { scale: mode === 'hover' ? 2.3 : 1, duration: 0.3, ease: 'back.out(3)' });

    window.addEventListener('mousemove', move, { passive: true });
    document.addEventListener('mouseover', over, { passive: true });
    html.addEventListener('mouseleave', leave);
    window.addEventListener('mousedown', down);
    window.addEventListener('mouseup', up);
    return () => {
      html.classList.remove('has-cursor');
      window.removeEventListener('mousemove', move);
      document.removeEventListener('mouseover', over);
      html.removeEventListener('mouseleave', leave);
      window.removeEventListener('mousedown', down);
      window.removeEventListener('mouseup', up);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <div ref={ring} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[200] h-9 w-9 rounded-full border-[1.5px] border-white mix-blend-difference will-change-transform">
        <div ref={fill} className="absolute inset-0 rounded-full bg-white opacity-0" />
      </div>
      <div ref={dot} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[200] h-1.5 w-1.5 rounded-full bg-white mix-blend-difference will-change-transform" />
    </>
  );
}
