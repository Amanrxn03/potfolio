import { Clapperboard, FolderPlus } from 'lucide-react';
import { PROFILE } from '../../data/profile';
import type { ShowreelConfig } from '../../types/portfolio';
import { CinematicPlayer } from '../media/CinematicPlayer';

export function ShowreelSection({ showreel }: { showreel: ShowreelConfig }) {
  return (
    <section
      id="showreel"
      aria-labelledby="showreel-heading"
      className="relative border-t border-white/10 px-6 py-24 md:px-10 md:py-36"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan-electric">
              04 // Showreel Stage
            </span>
            <h2
              id="showreel-heading"
              className="mt-3 font-display text-4xl font-bold uppercase tracking-editorial text-alabaster sm:text-6xl"
            >
              {PROFILE.showreelHeading}
            </h2>
          </div>
          <p className="max-w-md text-sm text-silver">
            {showreel.available
              ? 'Master visual compilation presented in full-width cinema framing.'
              : 'Dedicated widescreen reel stage awaiting final master export.'}
          </p>
        </div>

        {showreel.available && showreel.videoUrl ? (
          <CinematicPlayer
            src={showreel.videoUrl}
            poster={showreel.posterUrl || undefined}
            title="Amandeep Pradhan — Showreel"
            aspectRatio="16:9"
          />
        ) : (
          <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-charcoal via-obsidian to-charcoal p-8 md:p-16">
            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-cyan-electric/10 blur-3xl" />
            <div className="relative z-10 flex min-h-[340px] flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-electric/40 bg-cyan-electric/10 text-cyan-electric">
                <Clapperboard className="h-7 w-7" />
              </div>

              <span className="mt-6 font-mono text-xs uppercase tracking-[0.25em] text-cyan-electric">
                Showreel Slot Ready
              </span>
              <h3 className="mt-3 max-w-2xl font-display text-2xl font-bold uppercase tracking-tight text-alabaster md:text-4xl">
                MASTER SHOWREEL PLACEHOLDER
              </h3>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-silver">
                No standalone showreel master was found inside the source folders. Rather than
                auto-concatenating unrelated cuts or using placeholder footage, this stage is wired
                to automatically display your final showreel as soon as you place it below and run{' '}
                <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-alabaster">
                  npm run sync-media
                </code>
                .
              </p>

              <div className="mt-8 inline-flex items-center gap-3 rounded-xl border border-white/15 bg-black/50 px-5 py-3 font-mono text-xs text-silver">
                <FolderPlus className="h-4 w-4 text-cyan-electric" />
                <span>{showreel.expectedLocation}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
