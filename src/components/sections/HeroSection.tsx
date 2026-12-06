import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowDown, ArrowUpRight, Film } from 'lucide-react';
import { PROFILE } from '../../data/profile';

export function HeroSection({ totalProjects }: { totalProjects: number }) {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 36,
        opacity: 0,
        duration: 0.95,
        stagger: 0.11,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const scrollToWork = () => {
    document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative flex min-h-screen flex-col justify-between px-6 pb-10 pt-28 md:px-10 md:pt-36"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center">
        {/* Top studio eyebrow */}
        <div className="hero-stagger mb-6 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-electric/30 bg-cyan-electric/10 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.22em] text-cyan-electric backdrop-blur-sm">
            <Film className="h-3.5 w-3.5" />
            <span>{PROFILE.roleTitle}</span>
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver">
            {PROFILE.location}
          </span>
        </div>

        {/* Name */}
        <p className="hero-stagger font-mono text-xs uppercase tracking-[0.35em] text-silver md:text-sm">
          {PROFILE.name}
        </p>

        {/* Main kinetic headline */}
        <h1 className="hero-stagger mt-4 max-w-5xl font-display text-5xl font-extrabold uppercase leading-[0.92] tracking-editorial text-alabaster sm:text-7xl lg:text-[6.2rem]">
          TURNING FRAMES{' '}
          <span className="block sm:inline">
            INTO <span className="text-stroke-alabaster">STORIES.</span>
          </span>
        </h1>

        {/* Supporting copy */}
        <p className="hero-stagger mt-7 max-w-2xl text-base leading-relaxed text-silver md:text-xl">
          {PROFILE.supportingLine}
        </p>

        {/* CTAs */}
        <div className="hero-stagger mt-10 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={scrollToWork}
            data-cursor="EXPLORE"
            data-magnetic
            className="group inline-flex items-center gap-3 rounded-full bg-alabaster px-7 py-4 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-obsidian transition duration-300 hover:bg-cyan-electric focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-electric"
          >
            <span>Explore My Work</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>

          <a
            href="#showreel"
            data-cursor="REEL"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.03] px-6 py-4 font-mono text-xs uppercase tracking-[0.2em] text-alabaster backdrop-blur-sm transition hover:border-cyan-electric/60 hover:text-cyan-electric focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-electric"
          >
            <span>My Visual World</span>
          </a>
        </div>
      </div>

      {/* Bottom studio telemetry strip & scroll cue */}
      <div className="hero-stagger mx-auto mt-12 flex w-full max-w-7xl flex-wrap items-end justify-between gap-6 border-t border-white/10 pt-6">
        <div className="flex flex-wrap items-center gap-8 font-mono text-[11px] uppercase tracking-[0.18em] text-silver">
          <div>
            <span className="block text-alabaster/45">Archive</span>
            <span className="mt-0.5 block text-alabaster">{totalProjects} Verified Cuts</span>
          </div>
          <div>
            <span className="block text-alabaster/45">Disciplines</span>
            <span className="mt-0.5 block text-alabaster">Ads · Cinema · Podcasts · Reels</span>
          </div>
        </div>

        <button
          type="button"
          onClick={scrollToWork}
          className="group flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-silver transition hover:text-cyan-electric focus:outline-none"
        >
          <span>Scroll to Explore</span>
          <ArrowDown className="h-3.5 w-3.5 animate-bounce text-cyan-electric" />
        </button>
      </div>
    </section>
  );
}
