import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROFILE } from '../../data/profile';

gsap.registerPlugin(ScrollTrigger);

export function IntroSection({
  counts,
}: {
  counts: { total: number; ads: number; cinema: number; podcasts: number; reels: number };
}) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.intro-reveal', {
        y: 32,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="intro-heading"
      className="relative border-t border-white/10 px-6 py-24 md:px-10 md:py-36"
    >
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <span className="intro-reveal font-mono text-xs uppercase tracking-[0.28em] text-cyan-electric">
            01 // Creative Vision
          </span>
          <h2
            id="intro-heading"
            className="intro-reveal mt-4 font-display text-4xl font-bold uppercase leading-[0.98] tracking-editorial text-alabaster sm:text-6xl"
          >
            {PROFILE.introHeading}
          </h2>
          <p className="intro-reveal mt-6 max-w-2xl text-base leading-relaxed text-silver md:text-lg">
            {PROFILE.introBody}
          </p>
        </div>

        <div className="intro-reveal grid grid-cols-2 gap-4 sm:grid-cols-4 lg:col-span-5 lg:grid-cols-2">
          {[
            { label: 'Ads & Promos', value: counts.ads },
            { label: 'Cinematography', value: counts.cinema },
            { label: 'Podcast Cuts', value: counts.podcasts },
            { label: 'Short-Form Reels', value: counts.reels },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-charcoal/70 p-5 backdrop-blur-sm"
            >
              <span className="font-display text-3xl font-bold text-alabaster">{stat.value}</span>
              <span className="mt-1 block font-mono text-[11px] uppercase tracking-[0.16em] text-silver">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
