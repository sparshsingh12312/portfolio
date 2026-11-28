import { useRef } from 'react';
import { BookOpen, GitPullRequest, GraduationCap, MapPin } from 'lucide-react';
import { about, aboutFacts } from '../data/content';
import { Section } from '../components/ui';
import { SplitLines } from '../components/effects';
import { gsap, onEnter, useIsMobile, useReveal } from '../lib/motion';

const ICONS = [GraduationCap, BookOpen, GitPullRequest, MapPin];

export default function About() {
  const facts = useRef<HTMLUListElement>(null);
  const mobile = useIsMobile();

  useReveal(facts, (q, el) => {
    gsap.from(q('[data-fact]'), {
      y: 24, scale: 0.7, opacity: 0, duration: 0.7, stagger: 0.09, ease: 'back.out(2)',
      scrollTrigger: onEnter(el, 'top 88%'),
    });
    if (!mobile) {
      q('[data-float]').forEach((f, i) =>
        gsap.to(f, { y: -6, duration: 2.2 + i * 0.35, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: i * 0.3 }),
      );
    }
  }, [mobile]);

  return (
    <Section id="about" eyebrow="About" title="Who I am">
      <div className="gradient-border max-w-3xl rounded-3xl p-6 sm:p-8">
        <SplitLines text={about} className="text-lg leading-relaxed text-fg" />
      </div>
      <ul ref={facts} className="mt-8 flex max-w-3xl flex-wrap gap-3">
        {aboutFacts.map((f, i) => {
          const Icon = ICONS[i % ICONS.length];
          return (
            <li key={f} data-fact>
              <span data-float className="glass relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-fg transition-transform duration-200 hover:scale-105">
                <Icon size={15} className="text-cyan" /> {f}
              </span>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
