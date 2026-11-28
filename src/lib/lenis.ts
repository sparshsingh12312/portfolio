import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './motion';

let instance: Lenis | null = null;
let locks = 0;
const NAV_OFFSET = -96;

export const getLenis = () => instance;

/** Lenis smooth scroll driven by GSAP's ticker so ScrollTrigger stays in sync. */
export function initLenis() {
  const lenis = new Lenis({ lerp: 0.1, anchors: { offset: NAV_OFFSET } });
  instance = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis.destroy();
    instance = null;
  };
}

/** Scroll to an in-page hash with Lenis, or natively when Lenis is off. */
export function scrollToHash(hash: string) {
  const target = document.querySelector(hash);
  if (!target) return;
  if (instance) instance.scrollTo(target as HTMLElement, { offset: NAV_OFFSET });
  else target.scrollIntoView();
}

/** Reference-counted scroll lock for overlays (menu, lightbox). */
export function lockScroll(lock: boolean) {
  locks = Math.max(0, locks + (lock ? 1 : -1));
  const locked = locks > 0;
  if (locked) instance?.stop();
  else instance?.start();
  document.documentElement.style.overflow = locked ? 'hidden' : '';
}
