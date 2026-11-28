import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import gsap from 'gsap';

export const INTRO_KEY = 'sparsh-intro-seen';

export function introAlreadySeen(): boolean {
  try {
    if (new URLSearchParams(location.search).get('intro') === '0') return true; // ?intro=0 skips it
    return sessionStorage.getItem(INTRO_KEY) === '1';
  } catch {
    return false;
  }
}

function markSeen() {
  try {
    sessionStorage.setItem(INTRO_KEY, '1');
  } catch {
    /* storage unavailable – intro may replay, which is harmless */
  }
}

const LINE_1 = Array.from("Hi, I'm Sparsh 👋"); // Array.from keeps the emoji as one character
const LINE_2 = Array.from('Welcome to my world of code.');

// Pivot points inside the SVG's 320×420 viewBox.
const SHOULDER = '260 314';
const ELBOW = '276 250';
const NECK = '160 232';
const FEET = '160 420';

type Props = {
  /** The portfolio wrapper that the circular clip-path reveals. */
  siteRef: RefObject<HTMLDivElement | null>;
  /** Fired when the portfolio starts to be revealed (hero entrance hooks into this). */
  onReveal: () => void;
  onDone: () => void;
};

export default function Intro({ siteRef, onReveal, onDone }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const finishedRef = useRef(false);
  const skipRef = useRef<() => void>(() => {});

  const particles = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: 2 + Math.random() * 4,
        hue: Math.random() > 0.5 ? 'bg-violet' : 'bg-cyan',
      })),
    [],
  );

  useLayoutEffect(() => {
    const site = siteRef.current;
    const el = root.current;
    if (!site || !el) return;

    // --- lock scroll -------------------------------------------------------
    const html = document.documentElement;
    const prevHtml = html.style.overflow;
    const prevBody = document.body.style.overflow;
    html.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cy = vh / 2;
    const radius = Math.ceil(Math.hypot(vw, vh) / 2) + 20;
    const clip = (r: number) => `circle(${r}px at 50% ${cy}px)`;

    const finish = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      markSeen();
      gsap.set(site, { clearProps: 'clipPath,opacity,zIndex,position' });
      html.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
      onDone();
    };

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
      const line1 = q('[data-line1]')[0] as HTMLElement;
      const line2 = q('[data-line2]')[0] as HTMLElement;

      // The site sits above the intro but is fully clipped until the reveal.
      gsap.set(site, { position: 'relative', zIndex: 101 });

      // Ambient particles (kept even for reduced motion, but static there).
      if (!reduce) {
        q('[data-particle]').forEach((p) => {
          gsap.to(p, {
            y: gsap.utils.random(-60, -20),
            x: gsap.utils.random(-20, 20),
            opacity: gsap.utils.random(0.2, 0.9),
            duration: gsap.utils.random(2.5, 5),
            ease: 'sine.inOut',
            repeat: -1,
            yoyo: true,
            delay: gsap.utils.random(0, 2),
          });
        });
        gsap.to(q('[data-glow]'), { scale: 1.15, opacity: 0.9, duration: 3, ease: 'sine.inOut', repeat: -1, yoyo: true });
      }

      // -------------------------------------------------- reduced motion ----
      if (reduce) {
        line1.textContent = LINE_1.join('');
        line2.textContent = LINE_2.join('');
        gsap.set(site, { opacity: 0 });
        const tl = gsap.timeline({ onComplete: finish });
        tl.from(el, { opacity: 0, duration: 0.5 })
          .to({}, { duration: 1.8 })
          .call(onReveal)
          .to(site, { opacity: 1, duration: 0.6 })
          .to(el, { opacity: 0, duration: 0.6 }, '<');
        skipRef.current = () => {
          tl.kill();
          onReveal();
          gsap.to(site, { opacity: 1, duration: 0.3 });
          gsap.to(el, { opacity: 0, duration: 0.3, onComplete: finish });
        };
        return;
      }

      // ----------------------------------------------------- full motion ----
      gsap.set(site, { clipPath: clip(0) });
      const char = q('[data-char]');
      const body = q('[data-body]');
      const head = q('[data-head]');
      const arm = q('[data-arm]');
      const forearm = q('[data-forearm]');
      const eyes = q('[data-eyes]');
      const bubble = q('[data-bubble]');
      const cursor = q('[data-cursor]');
      const ring = q('[data-ring]');

      gsap.set(arm, { svgOrigin: SHOULDER, rotation: 150 });
      gsap.set(forearm, { svgOrigin: ELBOW });
      gsap.set(head, { svgOrigin: NECK });
      gsap.set(body, { svgOrigin: FEET });
      gsap.set(bubble, { scale: 0, opacity: 0 });
      gsap.set(char, { yPercent: 110, transformOrigin: '50% 100%' });
      gsap.to(cursor, { opacity: 0, duration: 0.45, repeat: -1, yoyo: true, ease: 'steps(1)' });

      const blink = () =>
        gsap.timeline().to(eyes, { scaleY: 0.1, transformOrigin: '50% 50%', duration: 0.07, ease: 'power1.in' })
          .to(eyes, { scaleY: 1, duration: 0.1, ease: 'power1.out' });

      const type = (target: HTMLElement, chars: string[], duration: number) => {
        const state = { n: 0 };
        return gsap.to(state, {
          n: chars.length,
          duration,
          ease: 'none',
          onUpdate: () => { target.textContent = chars.slice(0, Math.round(state.n)).join(''); },
        });
      };

      const tl = gsap.timeline({ onComplete: finish });

      // 1. scene fades in
      tl.from(q('[data-bg]'), { opacity: 0, duration: 0.4 })
        .from(q('[data-skip]'), { opacity: 0, y: -8, duration: 0.3 }, 0.2);

      // 2. pop up: stretch on the way up, squash on landing, elastic settle
      tl.fromTo(char, { yPercent: 110, scaleX: 0.86, scaleY: 1.16 },
        { yPercent: 0, duration: 0.5, ease: 'power3.out' }, 0.3)
        .to(char, { scaleX: 1.12, scaleY: 0.87, duration: 0.11, ease: 'power2.out' })
        .to(char, { scaleX: 1, scaleY: 1, duration: 0.8, ease: 'elastic.out(1.1, 0.32)' });

      // 3. raise the arm, then wave 4 times with a lagging wrist
      const WAVE = 0.23; // one swing
      const SWINGS = 8; // 4 back-and-forth waves
      tl.to(arm, { rotation: 35, duration: 0.42, ease: 'back.out(1.6)' }, 0.85)
        .addLabel('wave')
        .to(arm, { rotation: -25, duration: WAVE, ease: 'sine.inOut', repeat: SWINGS - 1, yoyo: true }, 'wave')
        // wrist counter-rotates a beat behind the arm (overlapping action / follow-through)
        .fromTo(forearm, { rotation: -16 }, { rotation: 12, duration: WAVE, ease: 'sine.inOut', repeat: SWINGS - 1, yoyo: true }, 'wave+=0.06')
        // secondary motion: head tilts and body sways at half the wave speed
        .to(head, { rotation: -5, duration: WAVE * 2, ease: 'sine.inOut', repeat: SWINGS / 2 - 1, yoyo: true }, 'wave')
        .to(body, { rotation: 1.8, duration: WAVE * 2, ease: 'sine.inOut', repeat: SWINGS / 2 - 1, yoyo: true }, 'wave')
        // settle into a relaxed raised hand
        .to(arm, { rotation: 12, duration: 0.45, ease: 'power2.out' }, `wave+=${WAVE * SWINGS}`)
        .to(forearm, { rotation: 0, duration: 0.45, ease: 'power2.out' }, '<')
        .to(head, { rotation: 3, duration: 0.6, ease: 'sine.inOut' }, '<')
        .to(body, { rotation: 0, duration: 0.6, ease: 'sine.inOut' }, '<')
        .add(blink(), 1.15)
        .add(blink(), 2.75);

      // 4. speech bubble + typing
      tl.to(bubble, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2.2)' }, 1.2)
        .add(type(line1, LINE_1, 0.75), 1.5)
        .add(type(line2, LINE_2, 1.05), 2.45);

      // 5. exit: bubble pops away, character slides down, circle reveal
      tl.addLabel('exit', 4.2)
        .to(bubble, { scale: 0.6, opacity: 0, duration: 0.25, ease: 'power2.in' }, 'exit')
        .to(char, { yPercent: 110, duration: 0.55, ease: 'power3.in' }, 'exit+=0.1')
        .to(q('[data-skip]'), { opacity: 0, duration: 0.25 }, 'exit')
        .call(onReveal, undefined, 'exit+=0.45')
        .fromTo(site, { clipPath: clip(0) }, { clipPath: clip(radius), duration: 1.1, ease: 'power3.inOut' }, 'exit+=0.45')
        .fromTo(ring, { width: 8, height: 8, opacity: 1 },
          { width: radius * 2 + 8, height: radius * 2 + 8, duration: 1.1, ease: 'power3.inOut' }, '<')
        .to(ring, { opacity: 0, duration: 0.3 }, '>-0.3');

      skipRef.current = () => {
        tl.kill();
        onReveal();
        gsap.to(site, { clipPath: clip(radius), duration: 0.6, ease: 'power3.inOut', onComplete: finish });
      };
    }, el);

    return () => {
      ctx.revert();
      html.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, [siteRef, onDone, onReveal]);

  const skip = () => {
    markSeen();
    skipRef.current();
  };

  return (
    <div ref={root} className="fixed inset-0 z-[100] overflow-hidden bg-bg" aria-label="Intro animation" role="dialog" aria-modal="true">
      {/* background glow + particles */}
      <div data-bg className="absolute inset-0">
        <div data-glow className="absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-violet/40 to-cyan/30 opacity-70 blur-[90px]" />
        {particles.map((p) => (
          <span key={p.id} data-particle className={`absolute rounded-full ${p.hue} opacity-40`}
            style={{ left: `${p.left}%`, top: `${p.top}%`, width: p.size, height: p.size }} />
        ))}
      </div>

      {/* glowing edge that rides the circular reveal */}
      <div data-ring className="pointer-events-none absolute left-1/2 top-1/2 h-0 w-0 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-cyan/80 opacity-0 shadow-[0_0_40px_6px_rgba(20,184,166,0.45),inset_0_0_30px_2px_rgba(47,158,95,0.5)]" />

      <button data-skip onClick={skip}
        className="glass glass-blur absolute right-5 top-5 z-10 rounded-full px-4 py-2 text-sm text-fg hover:text-ink focus-visible:outline-2 focus-visible:outline-cyan">
        Skip intro →
      </button>

      {/* character, anchored to the bottom of the screen */}
      <div className="absolute bottom-0 left-1/2 w-[min(64vw,340px)] -translate-x-[62%] sm:w-[min(40vw,380px)] sm:-translate-x-1/2">
        <div data-char className="relative will-change-transform">
          <Character />

          {/* speech bubble: above the head on phones, beside it on larger screens */}
          <div data-bubble
            className="absolute bottom-[100%] left-[62%] mb-3 w-[min(84vw,300px)] -translate-x-1/2 origin-bottom
                       sm:bottom-auto sm:left-[86%] sm:top-[4%] sm:mb-0 sm:w-[300px] sm:translate-x-0 sm:origin-bottom-left">
            <div className="relative rounded-2xl rounded-bl-md bg-white px-5 py-4 text-zinc-900 shadow-[0_10px_40px_-10px_rgba(47,158,95,0.5)]">
              <p className="font-display text-xl font-bold leading-tight sm:text-2xl">
                <span data-line1 />
              </p>
              <p className="mt-1 text-sm text-zinc-600 sm:text-base">
                <span data-line2 />
                <span data-cursor className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] bg-violet" />
              </p>
              {/* tail */}
              <span className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 bg-white sm:-left-1.5 sm:bottom-3 sm:translate-x-0" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Flat-vector developer. Pivots: shoulder (260,314), elbow (276,250), neck (160,232). */
function Character() {
  const skin = '#f3c4a0';
  const skinShade = '#e2a985';
  const hoodie = '#2f9e5f';
  const hoodieDark = '#1f7a4a';
  const ink = '#13261b';
  return (
    <svg viewBox="0 0 320 420" className="block h-auto w-full overflow-visible" role="img" aria-label="Cartoon developer waving">
      <g data-body>
        {/* hood behind the head */}
        <ellipse cx="160" cy="246" rx="92" ry="44" fill={hoodieDark} />
        {/* torso */}
        <path d="M34 420 C36 330 78 272 160 266 C242 272 284 330 286 420 Z" fill={hoodie} />
        <path d="M120 270 Q160 300 200 270" fill="none" stroke={hoodieDark} strokeWidth="8" strokeLinecap="round" />
        {/* drawstrings */}
        <path d="M144 286 L140 330" stroke="#e6f6ea" strokeWidth="4" strokeLinecap="round" />
        <path d="M176 286 L180 330" stroke="#e6f6ea" strokeWidth="4" strokeLinecap="round" />
        <circle cx="140" cy="333" r="4" fill="#e6f6ea" />
        <circle cx="180" cy="333" r="4" fill="#e6f6ea" />
        {/* chest logo */}
        <text x="160" y="378" textAnchor="middle" fontFamily="Space Grotesk, monospace" fontWeight="700" fontSize="26" fill="#a3e635">&lt;/&gt;</text>
        {/* resting left arm hint */}
        <path d="M66 340 C58 370 56 395 58 420" stroke={hoodieDark} strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.6" />
        {/* neck */}
        <rect x="145" y="214" width="30" height="40" rx="10" fill={skinShade} />

        <g data-head>
          {/* headphone band */}
          <path d="M78 150 C74 52 246 52 242 150" fill="none" stroke={ink} strokeWidth="12" strokeLinecap="round" />
          {/* face */}
          <ellipse cx="160" cy="152" rx="72" ry="78" fill={skin} />
          {/* ears */}
          <ellipse cx="88" cy="158" rx="9" ry="13" fill={skinShade} />
          <ellipse cx="232" cy="158" rx="9" ry="13" fill={skinShade} />
          {/* hair */}
          <path d="M86 140 C80 78 124 60 164 62 C210 60 244 90 234 142 C226 112 204 100 176 104 C168 92 150 88 136 96 C116 100 98 116 86 140 Z" fill={ink} />
          {/* headphone cups */}
          <rect x="62" y="128" width="28" height="54" rx="12" fill="#14b8a6" />
          <rect x="230" y="128" width="28" height="54" rx="12" fill="#14b8a6" />
          <rect x="68" y="136" width="10" height="38" rx="5" fill="#0f766e" opacity="0.5" />
          <rect x="242" y="136" width="10" height="38" rx="5" fill="#0f766e" opacity="0.5" />
          {/* brows */}
          <path d="M122 132 Q134 124 146 130" stroke={ink} strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M174 130 Q186 124 198 132" stroke={ink} strokeWidth="5" fill="none" strokeLinecap="round" />
          {/* eyes */}
          <g data-eyes>
            <ellipse cx="134" cy="154" rx="8" ry="10" fill={ink} />
            <ellipse cx="186" cy="154" rx="8" ry="10" fill={ink} />
            <circle cx="137" cy="150" r="2.8" fill="#fff" />
            <circle cx="189" cy="150" r="2.8" fill="#fff" />
          </g>
          {/* cheeks */}
          <ellipse cx="116" cy="178" rx="11" ry="7" fill="#f28b9b" opacity="0.45" />
          <ellipse cx="204" cy="178" rx="11" ry="7" fill="#f28b9b" opacity="0.45" />
          {/* smile */}
          <path d="M140 186 Q160 210 180 186 Q160 196 140 186 Z" fill="#7a2e3b" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
        </g>

        {/* waving arm (in front of the torso) */}
        <g data-arm>
          {/* base pose angled outward so the -25°…35° wave clears the head */}
          <g transform="rotate(22 260 314)">
          <line x1="260" y1="314" x2="276" y2="250" stroke={hoodie} strokeWidth="34" strokeLinecap="round" />
          <circle cx="260" cy="314" r="19" fill={hoodie} />
          <g data-forearm>
            <line x1="276" y1="250" x2="284" y2="198" stroke={hoodie} strokeWidth="30" strokeLinecap="round" />
            <line x1="272" y1="204" x2="298" y2="208" stroke={hoodieDark} strokeWidth="7" strokeLinecap="round" />
            {/* open hand, palm toward viewer */}
            <g>
              <rect x="271" y="160" width="32" height="36" rx="13" fill={skin} />
              <rect x="272" y="140" width="7" height="26" rx="3.5" fill={skin} />
              <rect x="280" y="135" width="7" height="30" rx="3.5" fill={skin} />
              <rect x="288" y="136" width="7" height="29" rx="3.5" fill={skin} />
              <rect x="296" y="142" width="7" height="24" rx="3.5" fill={skin} />
              <ellipse cx="267" cy="180" rx="6.5" ry="11" transform="rotate(-35 267 180)" fill={skin} />
              <path d="M268 178 Q277 184 286 178" stroke={skinShade} strokeWidth="2.5" fill="none" strokeLinecap="round" />
            </g>
          </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
