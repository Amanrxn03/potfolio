import { useState } from 'react';
import { ArrowUpRight, Check, Copy, FolderOpen, Mail } from 'lucide-react';
import { PROFILE } from '../../data/profile';

export function ContactSection() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.links.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback if clipboard blocked
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative border-t border-white/10 px-6 pb-20 pt-24 md:px-10 md:pt-36"
    >
      <div className="mx-auto max-w-7xl">
        <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan-electric">
          08 // Contact
        </span>

        <h2
          id="contact-heading"
          className="mt-4 max-w-4xl font-display text-5xl font-extrabold uppercase leading-[0.94] tracking-editorial text-alabaster sm:text-7xl"
        >
          {PROFILE.contactHeading}
        </h2>

        <p className="mt-6 max-w-xl text-lg text-silver md:text-xl">
          {PROFILE.contactSupporting}
        </p>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {/* LinkedIn */}
          <a
            href={PROFILE.links.linkedin}
            target="_blank"
            rel="noreferrer"
            data-cursor="OPEN"
            className="group flex flex-col justify-between rounded-2xl border border-white/15 bg-charcoal/80 p-6 transition hover:border-cyan-electric/60"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver">
                LinkedIn
              </span>
              <ArrowUpRight className="h-4 w-4 text-silver transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-electric" />
            </div>
            <p className="mt-6 font-display text-xl font-semibold text-alabaster group-hover:text-cyan-electric">
              Amandeep Pradhan
            </p>
            <span className="mt-1 font-mono text-xs text-silver">Connect professionally</span>
          </a>

          {/* Email Placeholder */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-charcoal/80 p-6">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver">
                Direct Email {PROFILE.links.emailIsPlaceholder ? '(Editable Placeholder)' : ''}
              </span>
              <Mail className="h-4 w-4 text-cyan-electric" />
            </div>
            <p className="mt-6 break-all font-mono text-sm text-alabaster">{PROFILE.links.email}</p>
            <div className="mt-4 flex items-center gap-3">
              <a
                href={`mailto:${PROFILE.links.email}`}
                className="rounded-full bg-alabaster px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-obsidian transition hover:bg-cyan-electric"
              >
                Send Inquiry
              </a>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-2 font-mono text-[11px] text-silver hover:text-alabaster"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-cyan-electric" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Instagram & Drive Archive */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-charcoal/80 p-6">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver">
                Social & Drive Archive
              </span>
              <FolderOpen className="h-4 w-4 text-cyan-electric" />
            </div>
            <div className="mt-6 space-y-2">
              <a
                href={PROFILE.links.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-display text-lg font-semibold text-alabaster transition hover:text-cyan-electric"
              >
                <span>{PROFILE.links.instagramHandle}</span>
                <ArrowUpRight className="h-4 w-4 text-silver" />
              </a>
              {PROFILE.links.instagramIsPlaceholder && (
                <span className="ml-2 font-mono text-[10px] font-normal text-silver">
                  (Placeholder)
                </span>
              )}
              <div>
                <a
                  href={PROFILE.links.driveArchive}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-cyan-electric underline hover:text-alabaster"
                >
                  <span>Google Drive Source Folder</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
            <span className="mt-3 font-mono text-xs text-silver">{PROFILE.location}</span>
          </div>
        </div>

        <footer className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 font-mono text-[11px] uppercase tracking-[0.18em] text-silver sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} {PROFILE.name}</span>
          <span>{PROFILE.location} · Turning Frames Into Stories</span>
        </footer>
      </div>
    </section>
  );
}
