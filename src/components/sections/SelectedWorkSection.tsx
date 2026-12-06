import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { PortfolioProject } from '../../types/portfolio';
import { ProjectCard } from '../media/ProjectCard';

gsap.registerPlugin(ScrollTrigger);

export function SelectedWorkSection({ featuredProjects }: { featuredProjects: PortfolioProject[] }) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.featured-item', {
        y: 42,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [featuredProjects.length]);

  if (!featuredProjects.length) return null;

  return (
    <section
      id="work"
      ref={sectionRef}
      aria-labelledby="selected-work-heading"
      className="relative border-t border-white/10 px-6 py-24 md:px-10 md:py-32"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan-electric">
              02 // Selected Works
            </span>
            <h2
              id="selected-work-heading"
              className="mt-3 font-display text-4xl font-bold uppercase tracking-editorial text-alabaster sm:text-5xl"
            >
              FEATURED CUTS
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-silver">
            Highlighted real projects spanning commercial films, real estate visuals, 4K
            cinematography, podcast highlights, and vertical storytelling.
          </p>
        </div>

        {/* Orientation-matched editorial grid: Row 1 (7+5 landscape), Row 2 (3+3+3+3 vertical), Row 3 (5+7 landscape) */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-12">
          {featuredProjects.map((project, idx) => {
            const mod = idx % 8;
            let spanClass = 'md:col-span-3';
            let fillHeight = false;

            if (mod === 0 || mod === 7) {
              spanClass = 'sm:col-span-2 md:col-span-7 md:h-[430px]';
              fillHeight = true;
            } else if (mod === 1 || mod === 6) {
              spanClass = 'sm:col-span-2 md:col-span-5 md:h-[430px]';
              fillHeight = true;
            } else {
              spanClass = 'sm:col-span-1 md:col-span-3';
              fillHeight = false;
            }

            return (
              <div key={project.id} className={`featured-item ${spanClass}`}>
                <ProjectCard
                  project={project}
                  variant="featured"
                  fillHeight={fillHeight}
                  index={idx}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
