import { useRef } from 'react';
import { ArrowUpRight, GitPullRequest } from 'lucide-react';
import { contributions, contributionsMeta } from '../data/content';
import { ExtLink, MaybeTodo, Section } from '../components/ui';
import { gsap, ScrollTrigger, useReveal } from '../lib/motion';

export default function Contributions() {
  const grid = useRef<HTMLDivElement>(null);

  useReveal(grid, (q) => {
    const cards = q('[data-pr]');
    gsap.set(cards, { y: 50, opacity: 0 });
    // Batch so each row staggers in as it scrolls into view.
    ScrollTrigger.batch(cards, {
      start: 'top 88%', once: true,
      onEnter: (batch) => gsap.to(batch, { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: 'power3.out', overwrite: true }),
    });
  });

  return (
    <Section id="contributions" eyebrow="Open Source" title="S&AI Contributions">
      <div className="-mt-4 mb-10 flex flex-wrap items-center gap-3 text-sm">
        <span className="text-muted">Repository:</span>
        <ExtLink href={contributionsMeta.repoUrl} className="chip">
          {contributionsMeta.repoName} <ArrowUpRight size={14} className="text-cyan" />
        </ExtLink>
        <ExtLink href={contributionsMeta.prListUrl} className="chip">
          All my pull requests <ArrowUpRight size={14} className="text-cyan" />
        </ExtLink>
      </div>
      <div ref={grid} className="grid gap-5 md:grid-cols-2">
        {contributions.map((c) => (
          <div key={c.pr} data-pr>
            <div className="group relative h-full transition-transform duration-300 ease-out hover:-translate-y-1.5">
              {/* hover glow (opacity only) */}
              <div aria-hidden className="absolute -inset-px rounded-3xl bg-gradient-to-br from-violet/70 to-cyan/70 opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-60" />
              <article className="card flex h-full flex-col">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <span className="font-mono text-xs text-subtle">{c.taskId}</span>
                  <span className="well inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-emerald-500">
                    <GitPullRequest size={12} /> {c.status}
                  </span>
                </div>
                <ExtLink href={c.url} className="group/link mb-4 inline-flex items-start gap-2 font-display text-lg font-semibold text-ink">
                  <span className="gradient-text shrink-0">#{c.pr}</span>
                  <span>{c.title}</span>
                  <ArrowUpRight size={16} className="mt-1 shrink-0 opacity-60 transition-transform duration-200 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 group-hover/link:opacity-100" />
                </ExtLink>
                <dl className="mt-auto space-y-2 text-sm">
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-subtle">What changed</dt>
                    <dd className="text-fg">{c.whatChanged}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-subtle">Why</dt>
                    <dd className="text-fg"><MaybeTodo value={c.why} /></dd>
                  </div>
                </dl>
              </article>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
