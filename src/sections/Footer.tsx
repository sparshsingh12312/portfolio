import { Mail } from 'lucide-react';
import { profile } from '../data/content';
import { ExtLink, GithubIcon, LinkedinIcon } from '../components/ui';

export default function Footer() {
  const icon = 'transition-transform duration-200 hover:-translate-y-1 hover:text-ink';
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-subtle sm:flex-row sm:px-8">
        <p>© {new Date().getFullYear()} {profile.name} · {profile.location}</p>
        <div className="flex items-center gap-4">
          <ExtLink href={profile.github} aria-label="GitHub" className={icon}><GithubIcon className="h-5 w-5" /></ExtLink>
          <ExtLink href={profile.linkedin} aria-label="LinkedIn" className={icon}><LinkedinIcon className="h-5 w-5" /></ExtLink>
          <ExtLink href={`mailto:${profile.email}`} aria-label="Email" className={icon}><Mail size={20} /></ExtLink>
        </div>
      </div>
    </footer>
  );
}
