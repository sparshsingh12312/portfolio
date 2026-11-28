import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { animate, motion, useMotionValue, useTransform, type AnimationPlaybackControls } from 'motion/react';
import { MacbookScroll } from './ui/macbook-scroll';
import { currentTheme } from '../lib/theme';

/** `?intro=0` skips the loading screen (handy while developing or for screenshots). */
export function introAlreadySeen(): boolean {
  try {
    return new URLSearchParams(location.search).get('intro') === '0';
  } catch {
    return false;
  }
}

type Props = {
  /** The portfolio wrapper underneath; it is revealed as the loader fades away. */
  siteRef: RefObject<HTMLDivElement | null>;
  /** Fired when the zoom into the screen starts (the hero entrance hooks into this). */
  onReveal: () => void;
  onDone: () => void;
};

// Point in MacbookScroll's 0-1 timeline where the lid is fully open and the screen at full size.
const OPEN = 0.3;
const EASE_OPEN = [0.65, 0, 0.35, 1] as const;
const EASE_ZOOM = [0.76, 0, 0.24, 1] as const;

/**
 * Loading screen: the MacBook lid opens while a counter runs to 100%, then the camera dives
 * into the laptop screen (which shows the hero) and crossfades into the live portfolio.
 */
export default function MacbookIntro({ siteRef, onReveal, onDone }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const progress = useMotionValue(0);
  const percent = useTransform(progress, [0, OPEN], [0, 100], { clamp: true });
  const percentText = useTransform(percent, (v) => `${Math.round(v)}%`);
  const barScale = useTransform(percent, [0, 100], [0, 1]);
  const skipRef = useRef<() => void>(() => {});
  const screenSrc = `${import.meta.env.BASE_URL}${currentTheme() === 'dark' ? 'macbook-screen-dark.png' : 'macbook-screen.png'}`;

  // Lock page scroll while the loader is up.
  useLayoutEffect(() => {
    const html = document.documentElement;
    const prev = [html.style.overflow, document.body.style.overflow];
    html.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    return () => {
      html.style.overflow = prev[0];
      document.body.style.overflow = prev[1];
    };
  }, []);

  useEffect(() => {
    const el = root.current;
    const st = stage.current;
    if (!el || !st || !siteRef.current) return;

    let cancelled = false;
    let revealed = false;
    let running: AnimationPlaybackControls[] = [];
    const run = (c: AnimationPlaybackControls) => { running.push(c); return c; };
    const reveal = () => { if (!revealed) { revealed = true; onReveal(); } };
    const finish = () => { if (!cancelled) { cancelled = true; onDone(); } };

    // MacbookScroll shrinks itself on small screens (scale 0.35 / 0.5 / 1). At full size the open
    // laptop spans ~1120px from title to screen bottom, so scale it to fit the viewport height
    // and lift it by the title's height as the title fades out.
    const inner = () => (window.innerWidth >= 768 ? 1 : window.innerWidth >= 640 ? 0.5 : 0.35);
    let lift = 0;
    const fit = () => {
      const s = Math.max(0.4, Math.min(1, (window.innerHeight - 130) / (1120 * inner())));
      st.style.setProperty('--fit', String(s));
      lift = -170 * inner() * s;
    };
    fit();
    window.addEventListener('resize', fit);

    const sequence = async () => {
      const img = el.querySelector<HTMLImageElement>('[data-screen]');
      if (img && !img.complete) await new Promise((r) => { img.onload = img.onerror = r; });
      if (cancelled) return;

      // 1. Lid opens, counter runs to 100%.
      run(animate(st, { y: lift }, { duration: 2.3, ease: EASE_OPEN, delay: 0.35 }));
      await run(animate(progress, OPEN, { duration: 2.3, ease: EASE_OPEN, delay: 0.35 }));
      if (cancelled) return;
      await new Promise((r) => setTimeout(r, 180));
      if (cancelled || !img) return;

      // 2. Dive into the screen: scale it from its top-left corner until it covers the viewport.
      const r = img.getBoundingClientRect();
      const s = Math.max(window.innerWidth / r.width, window.innerHeight / r.height) * 1.02;
      const sr = st.getBoundingClientRect();
      st.style.transformOrigin = `${r.left - sr.left}px ${r.top - sr.top}px`;
      run(animate(el.querySelectorAll('[data-chrome]'), { opacity: 0 }, { duration: 0.3 }));
      // r already includes the current lift, so subtract it out of the target translation.
      const zoom = run(animate(st, { x: -r.left, y: lift - r.top, scale: s }, { duration: 1.05, ease: EASE_ZOOM }));
      setTimeout(reveal, 350);

      // 3. Crossfade from the screenshot to the live site.
      run(animate(st, { filter: ['blur(0px)', 'blur(10px)'] }, { duration: 0.45, delay: 0.65, ease: 'easeIn' }));
      await run(animate(el, { opacity: 0 }, { duration: 0.5, ease: 'easeOut', delay: 0.7 }));
      await zoom;
      finish();
    };

    skipRef.current = () => {
      running.forEach((c) => c.stop());
      running = [];
      reveal();
      animate(el, { opacity: 0 }, { duration: 0.35 }).then(finish);
    };

    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') skipRef.current(); };
    window.addEventListener('keydown', onKey);
    sequence();

    return () => {
      cancelled = true;
      running.forEach((c) => c.stop());
      window.removeEventListener('resize', fit);
      window.removeEventListener('keydown', onKey);
    };
  }, [siteRef, onReveal, onDone, progress]);

  return (
    <div ref={root} role="dialog" aria-modal="true" aria-label="Loading portfolio"
      className="fixed inset-0 z-[100] overflow-hidden bg-bg">
      {/* soft green glow behind the laptop */}
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-[55%] h-[70vmin] w-[90vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-violet/25 to-cyan/20 blur-[100px]" />

      <div className="absolute inset-0 flex items-start justify-center">
        <div ref={stage} className="origin-top will-change-transform">
          <div className="origin-top [scale:var(--fit,1)]">
            <MacbookScroll
              progress={progress}
              src={screenSrc}
              showGradient={false}
              className="min-h-0 pt-[12vh] md:py-0 md:pt-[10vh]"
              title={<span>Built with code, curiosity <br /> and a little bit of AI.</span>}
            />
          </div>
        </div>
      </div>

      {/* loading readout */}
      <div data-chrome className="absolute inset-x-0 bottom-8 mx-auto flex w-[min(80vw,320px)] flex-col items-center gap-3">
        <div className="flex w-full items-baseline justify-between font-display text-sm text-muted">
          <span className="tracking-[0.2em] uppercase">Sparsh Singh</span>
          <motion.span className="tabular-nums text-ink">{percentText}</motion.span>
        </div>
        <div className="h-[3px] w-full overflow-hidden rounded-full bg-line">
          <motion.div className="h-full w-full origin-left rounded-full bg-gradient-to-r from-violet to-cyan" style={{ scaleX: barScale }} />
        </div>
      </div>

      <button data-chrome onClick={() => skipRef.current()}
        className="glass glass-blur absolute right-5 top-5 z-10 rounded-full px-4 py-2 text-sm text-fg hover:text-ink">
        Skip →
      </button>
    </div>
  );
}
