import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { interests, skillGroups } from '../data/content';
import { ExtLink, Section } from '../components/ui';
import { TiltCard } from '../components/effects';
import { gsap, onEnter, useReveal } from '../lib/motion';

const marqueeItems = [...skillGroups.flatMap((g) => g.skills.map((s) => s.name)), ...interests];

function Marquee() {
  const row = (hidden?: boolean) => (
    <ul aria-hidden={hidden} className="flex shrink-0 items-center">
      {marqueeItems.map((n) => (
        <li key={n} className="flex items-center whitespace-nowrap font-display text-3xl font-bold text-ink/80 sm:text-5xl">
          <span className="px-6">{n}</span>
          <span className="gradient-text">✦</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="marquee relative mt-14 overflow-hidden py-4 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
      <div className="marquee-track flex w-max will-change-transform">
        {row()}
        {row(true)}
      </div>
    </div>
  );
}

export default function Skills() {
  const grid = useRef<HTMLDivElement>(null);

  useReveal(grid, (q, el) => {
    gsap.from(q('[data-skill-card]'), {
      y: 60, opacity: 0, rotateX: -12, transformPerspective: 900, duration: 0.9, stagger: 0.12, ease: 'power3.out',
      scrollTrigger: onEnter(el, 'top 82%'),
    });
    gsap.from(q('[data-skill-chip]'), {
      y: 14, opacity: 0, duration: 0.5, stagger: 0.04, ease: 'power2.out', delay: 0.35,
      scrollTrigger: onEnter(el, 'top 82%'),
    });
  });

  return (
    <Section id="skills" eyebrow="Skills" title="What I work with">
      <p className="-mt-6 mb-8 text-sm text-subtle">Every skill links to the work that shows it.</p>
      <div ref={grid}>
        <div className="grid gap-5 md:grid-cols-3">
          {skillGroups.map((g) => (
            <div key={g.category} data-skill-card>
              <TiltCard className="card h-full">
                <h3 className="mb-4 text-lg font-semibold">{g.category}</h3>
                <div className="relative z-10 flex flex-wrap gap-2">
                  {g.skills.map((s) => (
                    <span key={s.name} data-skill-chip className="inline-block">
                      <ExtLink href={s.proof} className="chip" title={`Proof: ${s.proof}`}>
                        {s.name} <ArrowUpRight size={14} className="text-cyan" />
                      </ExtLink>
                    </span>
                  ))}
                </div>
              </TiltCard>
            </div>
          ))}
        </div>
        <div className="mt-8">
          <h3 className="mb-3 text-sm font-medium uppercase tracking-wider text-subtle">Interests</h3>
          <div className="flex flex-wrap gap-2">
            {interests.map((i) => (
              <span key={i} data-skill-chip className="well rounded-full px-3.5 py-1.5 text-sm text-fg">
                #{i}
              </span>
            ))}
          </div>
        </div>
      </div>
      <Marquee />
    </Section>
  );
}
