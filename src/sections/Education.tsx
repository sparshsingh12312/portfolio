import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, BadgeCheck, CalendarDays, GraduationCap, ImageOff, X, ZoomIn } from 'lucide-react';
import { achievements, education, type Achievement } from '../data/content';
import { ExtLink, MaybeTodo, Section } from '../components/ui';
import { gsap, useIsMobile, useMedia, useReveal } from '../lib/motion';
import { lockScroll } from '../lib/lenis';

function Thumb({ a, id, onOpen }: { a: Achievement; id: string; onOpen: () => void }) {
  const [failed, setFailed] = useState(false);
  if (!a.certificate || failed) {
    return (
      <div className="well flex aspect-[4/3] w-full items-center justify-center gap-2 rounded-2xl text-xs text-subtle">
        <ImageOff size={16} /> Certificate image not added yet
      </div>
    );
  }
  return (
    <button onClick={onOpen} className="group relative block w-full overflow-hidden rounded-2xl" aria-label={`Open ${a.title} certificate`}>
      <motion.img layoutId={id} src={a.certificate} alt={`${a.title} certificate`} onError={() => setFailed(true)}
        className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-110" />
      <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <ZoomIn size={22} />
      </span>
    </button>
  );
}

function Lightbox({ item, onClose }: { item: { a: Achievement; id: string } | null; onClose: () => void }) {
  useEffect(() => {
    if (!item) return;
    lockScroll(true);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => { lockScroll(false); window.removeEventListener('keydown', esc); };
  }, [item, onClose]);

  // Portalled to <body> so section scroll transforms can't trap the fixed overlay.
  return createPortal(
    <AnimatePresence>
      {item && item.a.certificate && (
        <motion.div key="lb" role="dialog" aria-modal="true" aria-label={`${item.a.title} certificate`}
          className="fixed inset-0 z-[80] flex items-center justify-center p-4" onClick={onClose}>
          <motion.div className="absolute inset-0 bg-black/85" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.img layoutId={item.id} src={item.a.certificate} alt={`${item.a.title} certificate`}
            className="relative max-h-[86vh] max-w-full rounded-xl shadow-2xl" onClick={(e) => e.stopPropagation()}
            transition={{ type: 'spring', stiffness: 260, damping: 30 }} />
          <motion.button initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }}
            className="glass glass-blur absolute right-4 top-4 rounded-full p-2 text-ink" aria-label="Close" onClick={onClose}>
            <X size={20} />
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export default function Education() {
  const timeline = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<{ a: Achievement; id: string } | null>(null);
  const mobile = useIsMobile();
  const twoCol = useMedia('(min-width: 1024px)');

  useReveal(timeline, (q, el) => {
    gsap.fromTo(q('[data-tl-fill]'), { scaleY: 0 }, {
      scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 70%', end: 'bottom 60%', scrub: 0.4 },
    });
    q('[data-tl-item]').forEach((item) => {
      const side = item.dataset.side === 'left' && twoCol ? -1 : 1;
      const st = { trigger: item, start: 'top 85%', once: true };
      gsap.from(item.querySelector('[data-tl-card]'), { x: 70 * side, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { ...st } });
      gsap.from(item.querySelector('[data-tl-dot]'), { scale: 0, duration: 0.5, ease: 'back.out(3)', scrollTrigger: { ...st } });
    });
  }, [mobile, twoCol]);

  const items = [{ kind: 'edu' as const }, ...achievements.map((a, i) => ({ kind: 'ach' as const, a, i }))];

  return (
    <Section id="education" eyebrow="Education & Achievements" title="Learning & milestones">
      <div ref={timeline} className="relative">
        {/* track + self-drawing line */}
        <div aria-hidden className="absolute bottom-0 left-4 top-0 w-[2px] -translate-x-1/2 rounded-full bg-line lg:left-1/2">
          <div data-tl-fill className="h-full w-full origin-top rounded-full bg-gradient-to-b from-violet to-cyan will-change-transform" />
        </div>

        <ol className="space-y-10 lg:space-y-14">
          {items.map((it, idx) => {
            const left = idx % 2 === 0;
            return (
              <li key={idx} data-tl-item data-side={left ? 'left' : 'right'} className="relative pl-12 lg:grid lg:grid-cols-2 lg:gap-16 lg:pl-0">
                <span data-tl-dot aria-hidden
                  className="absolute left-4 top-7 z-10 h-4 w-4 -translate-x-1/2 rounded-full bg-gradient-to-br from-violet to-cyan ring-4 ring-bg lg:left-1/2" />
                <div data-tl-card className={left ? 'lg:col-start-1' : 'lg:col-start-2'}>
                  {it.kind === 'edu' ? (
                    <div className="gradient-border flex flex-col gap-4 rounded-3xl p-6 transition-transform duration-300 hover:-translate-y-1 sm:flex-row sm:items-center">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet to-cyan text-white">
                        <GraduationCap size={24} />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold">{education.degree}</h3>
                        <p className="text-muted">{education.institution}</p>
                        <p className="mt-1 text-sm text-subtle">{education.year} · {education.graduation}</p>
                      </div>
                    </div>
                  ) : (
                    <article className="card flex flex-col gap-4 transition-transform duration-300 hover:-translate-y-1">
                      <Thumb a={it.a} id={`cert-${it.i}`} onOpen={() => setOpen({ a: it.a, id: `cert-${it.i}` })} />
                      <div>
                        <p className="mb-1 inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-subtle">
                          <Award size={13} className="text-violet" /> {it.a.type}
                        </p>
                        <h3 className="text-base font-semibold leading-snug">{it.a.title}</h3>
                        <p className="mt-1 text-sm text-muted">{it.a.organizer}</p>
                        <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted">
                          <CalendarDays size={14} /> <MaybeTodo value={it.a.date} />
                        </p>
                      </div>
                      <ExtLink href={it.a.verifyUrl} className="btn-ghost justify-center !py-2">
                        <BadgeCheck size={16} className="text-cyan" /> Verify
                      </ExtLink>
                    </article>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <Lightbox item={open} onClose={() => setOpen(null)} />
    </Section>
  );
}
