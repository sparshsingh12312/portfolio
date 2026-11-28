import { useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { ChevronDown, GitFork } from 'lucide-react';
import { projects, type Project } from '../data/content';
import { ExtLink, GithubIcon, MaybeTodo, Section } from '../components/ui';
import { TiltCard } from '../components/effects';
import { gsap, onEnter, useReveal } from '../lib/motion';

const ease = [0.22, 1, 0.36, 1] as const;

function ProjectCard({ p }: { p: Project }) {
  const [open, setOpen] = useState(false);
  return (
    <TiltCard className="rounded-3xl" max={5} resetOnClick>
      <motion.article layout transition={{ duration: 0.45, ease }} className="card flex flex-col">
        <motion.div layout="position">
          <h3 className="text-2xl font-bold">{p.name}</h3>
          <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted">
            <GitFork size={14} className="text-cyan" /> Forked from{' '}
            <ExtLink href={p.original.url} className="relative z-10 text-fg underline decoration-violet/60 underline-offset-4 hover:text-ink">
              {p.original.label}
            </ExtLink>
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {p.stack.map((s) => (
              <span key={s} className="well rounded-full px-2.5 py-0.5 font-mono text-xs text-cyan">{s}</span>
            ))}
          </div>
          <div className="mt-6 text-sm leading-relaxed">
            <p className="mb-1 text-xs uppercase tracking-wider text-subtle">Problem</p>
            <p>{p.problem}</p>
          </div>
        </motion.div>

        <AnimatePresence initial={false} mode="popLayout">
          {open && (
            <motion.dl key="details" layout="position"
              initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease }}
              className="mt-4 space-y-4 text-sm leading-relaxed" id={`${p.name}-details`}>
              <div>
                <dt className="mb-1 text-xs uppercase tracking-wider text-subtle">Architecture</dt>
                <dd>{p.architecture}</dd>
              </div>
              <div>
                <dt className="mb-1 text-xs uppercase tracking-wider text-subtle">My contribution</dt>
                <dd><MaybeTodo value={p.contribution} /></dd>
              </div>
            </motion.dl>
          )}
        </AnimatePresence>

        <motion.div layout="position" className="relative z-10 mt-6 flex flex-wrap items-center gap-3 pt-2">
          <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls={`${p.name}-details`}
            className="btn-ghost !py-2">
            {open ? 'Hide details' : 'Show details'}
            <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.3 }} className="flex"><ChevronDown size={16} /></motion.span>
          </button>
          <ExtLink href={p.fork} className="btn-ghost !py-2"><GithubIcon className="h-4 w-4" /> My fork</ExtLink>
          <ExtLink href={p.original.url} className="btn-ghost !py-2"><GitFork size={16} /> Original repo</ExtLink>
        </motion.div>
      </motion.article>
    </TiltCard>
  );
}

export default function Projects() {
  const grid = useRef<HTMLDivElement>(null);
  useReveal(grid, (q, el) => {
    gsap.from(q('[data-project]'), {
      y: 70, opacity: 0, duration: 1, stagger: 0.15, ease: 'power3.out', scrollTrigger: onEnter(el, 'top 82%'),
    });
  });
  return (
    <Section id="projects" eyebrow="Projects" title="Things I've worked on">
      <LayoutGroup>
        <div ref={grid} className="grid items-start gap-6 lg:grid-cols-2">
          {projects.map((p) => (
            <div key={p.name} data-project><ProjectCard p={p} /></div>
          ))}
        </div>
      </LayoutGroup>
    </Section>
  );
}
