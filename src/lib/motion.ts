import { useEffect, useLayoutEffect, useState, type DependencyList, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };

const REDUCED = '(prefers-reduced-motion: reduce)';
const FINE = '(hover: hover) and (pointer: fine)';
const MOBILE = '(max-width: 767px)';

const matches = (q: string) => typeof window !== 'undefined' && window.matchMedia(q).matches;
export const reducedNow = () => matches(REDUCED);
export const finePointerNow = () => matches(FINE);
export const mobileNow = () => matches(MOBILE);

export function useMedia(q: string) {
  const [m, setM] = useState(() => matches(q));
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [q]);
  return m;
}
export const useReducedMotion = () => useMedia(REDUCED);
export const useFinePointer = () => useMedia(FINE);
export const useIsMobile = () => useMedia(MOBILE);

type Q = (selector: string) => HTMLElement[];

/**
 * Runs GSAP code scoped to an element, before paint, and reverts it on unmount.
 * Skipped entirely when the user prefers reduced motion, so content stays static and visible.
 */
export function useReveal<T extends HTMLElement>(
  scope: RefObject<T | null>,
  build: (q: Q, el: T) => void,
  deps: DependencyList = [],
) {
  useLayoutEffect(() => {
    const el = scope.current;
    if (!el || reducedNow()) return;
    const ctx = gsap.context(() => build(gsap.utils.selector(el) as Q, el), el);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** Fresh one-shot ScrollTrigger config (gsap mutates these objects, so never share one). */
export const onEnter = (trigger: Element, start = 'top 80%') => ({ trigger, start, once: true });

/** Violet → cyan colour for character i of n (keeps gradient look on split text). */
export const gradientAt = (i: number, n: number) =>
  `color-mix(in oklab, var(--color-cyan) ${n <= 1 ? 0 : Math.round((i / (n - 1)) * 100)}%, var(--color-violet))`;
