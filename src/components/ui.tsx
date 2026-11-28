import { useRef, type ReactNode, type AnchorHTMLAttributes, type SVGProps } from 'react';
import { gsap, gradientAt, onEnter, useIsMobile, useReveal } from '../lib/motion';

/** External link that always opens in a new tab. */
export function ExtLink({ children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  );
}

/** Two soft gradient blobs that drift (CSS) and parallax on scroll (GSAP, desktop). */
function Blobs({ flip }: { flip: boolean }) {
  const blob = (color: 'violet' | 'cyan') =>
    `blob h-full w-full rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-${color})_20%,transparent),transparent_68%)]`;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <div data-par className={`absolute top-[5%] h-[30rem] w-[30rem] ${flip ? 'right-[-12%]' : 'left-[-12%]'}`}>
        <div className={blob('violet')} />
      </div>
      <div data-par className={`absolute bottom-[0%] h-[26rem] w-[26rem] ${flip ? 'left-[-8%]' : 'right-[-8%]'}`}>
        <div className={blob('cyan')} style={{ animationDelay: '-7s' }} />
      </div>
    </div>
  );
}

const FLIP_IDS = new Set(['skills', 'projects', 'contact']);

export function Section({ id, eyebrow, title, big = false, children }: {
  id: string; eyebrow: string; title: string; big?: boolean; children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const mobile = useIsMobile();

  useReveal(ref, (q, el) => {
    gsap.from(q('[data-eyebrow]'), { y: 16, opacity: 0, duration: 0.6, ease: 'power3.out', scrollTrigger: onEnter(el, 'top 78%') });
    gsap.from(q('[data-tw]'), {
      yPercent: 115, rotate: big ? 10 : 0, transformOrigin: '0% 100%', opacity: 0,
      duration: big ? 1.1 : 0.9, stagger: big ? 0.04 : 0.08, ease: 'power4.out',
      scrollTrigger: onEnter(el, 'top 78%'),
    });
    // Scroll-linked entrance: the section body tilts up out of perspective as it scrolls in.
    gsap.fromTo(q('[data-sec-body]'),
      { y: mobile ? 40 : 90, rotateX: mobile ? 0 : 9, scale: 0.96, opacity: 0.25, transformPerspective: 1400, transformOrigin: '50% 0%' },
      { y: 0, rotateX: 0, scale: 1, opacity: 1, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 35%', scrub: 0.6 } });
    // Heading drifts slightly slower than the page for depth.
    gsap.fromTo(q('h2'), { yPercent: 0 }, {
      yPercent: -30, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 40%', end: 'bottom top', scrub: true },
    });
    if (!mobile) {
      q('[data-par]').forEach((b, i) =>
        gsap.fromTo(b, { yPercent: i % 2 ? 20 : -20 }, {
          yPercent: i % 2 ? -25 : 25, ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
        }),
      );
    }
  }, [mobile, big]);

  const words = title.split(' ');
  const totalChars = title.replace(/\s/g, '').length;
  let charIndex = 0;

  return (
    <section ref={ref} id={id} className="relative isolate">
      <Blobs flip={FLIP_IDS.has(id)} />
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 md:py-28">
        <p data-eyebrow className="mb-2 font-display text-sm font-medium uppercase tracking-[0.2em] gradient-text">{eyebrow}</p>
        <h2 aria-label={title}
          className={big ? 'mb-12 text-6xl font-bold leading-[0.95] tracking-tight sm:text-8xl md:text-9xl' : 'mb-10 text-3xl font-bold sm:text-4xl'}>
          {words.map((w, i) => (
            <span key={i} aria-hidden className="mr-[0.25em] inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-top last:mr-0">
              {big
                ? Array.from(w).map((c, j) => (
                    <span key={j} data-tw className="inline-block" style={{ color: gradientAt(charIndex++, totalChars) }}>{c}</span>
                  ))
                : <span data-tw className="inline-block">{w}</span>}
            </span>
          ))}
        </h2>
        <div data-sec-body>{children}</div>
      </div>
    </section>
  );
}

/** Renders text, highlighting TODO markers so they're easy to spot. */
export function MaybeTodo({ value }: { value: string }) {
  return value.startsWith('TODO(') ? <span className="todo">{value}</span> : <>{value}</>;
}

export function GithubIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 .5C5.73.5.5 5.73.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.4-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z" />
    </svg>
  );
}

export function LinkedinIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}
