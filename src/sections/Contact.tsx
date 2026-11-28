import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Mail, Phone, Send } from 'lucide-react';
import { profile } from '../data/content';
import { ExtLink, GithubIcon, LinkedinIcon, Section } from '../components/ui';
import { Magnetic } from '../components/effects';
import { gsap, onEnter, reducedNow, useReveal } from '../lib/motion';

type Field = 'name' | 'email' | 'message';
type Errors = Partial<Record<Field, string>>;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function FloatingField({ id, label, error, children }: { id: Field; label: string; error?: string; children: ReactNode }) {
  return (
    <div data-field>
      <div className="relative">
        {children}
        <label htmlFor={id}
          className="pointer-events-none absolute left-4 top-4 origin-left text-subtle transition-transform duration-200 ease-out
                     peer-focus:-translate-y-3 peer-focus:scale-75 peer-focus:text-violet
                     peer-[:not(:placeholder-shown)]:-translate-y-3 peer-[:not(:placeholder-shown)]:scale-75">
          {label}
        </label>
        <span aria-hidden className="pointer-events-none absolute inset-x-3 bottom-0 h-0.5 origin-center scale-x-0 rounded-full bg-gradient-to-r from-violet to-cyan transition-transform duration-300 ease-out peer-focus:scale-x-100" />
      </div>
      <AnimatePresence>
        {error && (
          <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
            className="mt-1 text-xs text-rose-500">{error}</motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Contact() {
  const [toast, setToast] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState<Errors>({});
  const wrap = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const toastTimer = useRef(0);

  useReveal(wrap, (q, el) => {
    gsap.from(q('[data-contact-item]'), { y: 40, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', scrollTrigger: onEnter(el, 'top 85%') });
    gsap.from(q('[data-field]'), { y: 30, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out', delay: 0.2, scrollTrigger: onEnter(el, 'top 85%') });
  });

  const showToast = (msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2200);
  };

  const copy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      window.setTimeout(() => setCopied(null), 1600);
      showToast(`${label} copied to clipboard`);
    } catch {
      showToast(`Couldn't copy — ${value}`);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (form.name.trim().length < 2) next.name = 'Please enter your name.';
    if (!EMAIL_RE.test(form.email.trim())) next.email = 'Please enter a valid email.';
    if (form.message.trim().length < 10) next.message = 'Message should be at least 10 characters.';
    setErrors(next);
    if (Object.keys(next).length) {
      if (!reducedNow()) gsap.fromTo(formRef.current, { x: -10 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)' });
      return;
    }
    const subject = encodeURIComponent(`Portfolio contact from ${form.name.trim()}`);
    const body = encodeURIComponent(`${form.message.trim()}\n\n— ${form.name.trim()} (${form.email.trim()})`);
    window.open(`mailto:${profile.email}?subject=${subject}&body=${body}`, '_blank', 'noopener');
    showToast('Opening your email app…');
  };

  const channels = [
    { label: 'Email', value: profile.email, href: `mailto:${profile.email}`, icon: <Mail size={18} /> },
    { label: 'Phone', value: profile.phone, href: `tel:${profile.phone}`, icon: <Phone size={18} /> },
  ];

  const input = 'well peer w-full rounded-2xl px-4 pb-2.5 pt-6 text-ink outline-none';

  return (
    <Section id="contact" eyebrow="Contact" title="Let's talk" big>
      <div ref={wrap} className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <p data-contact-item className="mb-6 text-muted">Open to internships where I can learn by building real AI systems.</p>
          {channels.map((c) => (
            <div key={c.label} data-contact-item>
            <div className="group card flex items-center justify-between gap-3 !rounded-full !py-3 !pl-5 !pr-3 transition-transform duration-300 hover:-translate-y-1">
              <ExtLink href={c.href} className="flex min-w-0 items-center gap-3 hover:text-ink">
                <span className="text-cyan transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-125">{c.icon}</span>
                <span className="truncate">{c.value}</span>
              </ExtLink>
              <button onClick={() => copy(c.label, c.value)}
                className="glass relative flex h-9 w-9 items-center justify-center rounded-full text-muted transition-transform hover:text-ink active:scale-85"
                aria-label={`Copy ${c.label}`}>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={copied === c.label ? 'ok' : 'copy'} className="flex"
                    initial={{ scale: 0, rotate: -45, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} exit={{ scale: 0, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 25 }}>
                    {copied === c.label ? <Check size={16} className="text-emerald-500" /> : <Copy size={16} />}
                  </motion.span>
                </AnimatePresence>
              </button>
            </div>
            </div>
          ))}
          <div data-contact-item className="flex gap-3 pt-2">
            <Magnetic><ExtLink href={profile.github} className="btn-ghost"><GithubIcon className="h-4 w-4" /> GitHub</ExtLink></Magnetic>
            <Magnetic><ExtLink href={profile.linkedin} className="btn-ghost"><LinkedinIcon className="h-4 w-4" /> LinkedIn</ExtLink></Magnetic>
          </div>
        </div>

        <form ref={formRef} onSubmit={submit} noValidate className="card space-y-4 sm:p-7">
          <FloatingField id="name" label="Name" error={errors.name}>
            <input id="name" type="text" placeholder=" " autoComplete="name" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} aria-invalid={!!errors.name} />
          </FloatingField>
          <FloatingField id="email" label="Email" error={errors.email}>
            <input id="email" type="email" placeholder=" " autoComplete="email" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} className={input} aria-invalid={!!errors.email} />
          </FloatingField>
          <FloatingField id="message" label="Message" error={errors.message}>
            <textarea id="message" rows={5} placeholder=" " value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })} className={`${input} resize-none`} aria-invalid={!!errors.message} />
          </FloatingField>
          <div data-field>
            <button type="submit" className="btn-primary group w-full justify-center">
              <Send size={16} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-1" /> Send message
            </button>
            <p className="mt-3 text-center text-xs text-subtle">Opens your email app with the message filled in.</p>
          </div>
        </form>
      </div>

      {createPortal(
      <AnimatePresence>
        {toast && (
          <motion.div key={toast} role="status"
            initial={{ opacity: 0, y: 24, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="glass glass-blur fixed bottom-6 left-0 right-0 z-[70] mx-auto flex w-max max-w-[90vw] items-center gap-2 rounded-full px-5 py-3 text-sm text-ink">
            <Check size={16} className="text-emerald-500" /> {toast}
          </motion.div>
        )}
      </AnimatePresence>,
      document.body,
      )}
    </Section>
  );
}
