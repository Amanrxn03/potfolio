import { EXPERIENCES, PROFILE, SKILL_GROUPS } from '../../data/profile';

export function AboutExperienceSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative border-t border-white/10 px-6 py-24 md:px-10 md:py-36"
    >
      <div className="mx-auto max-w-7xl space-y-24">
        {/* About Me */}
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan-electric">
              05 // About Me
            </span>
            <h2
              id="about-heading"
              className="mt-3 font-display text-4xl font-bold uppercase tracking-editorial text-alabaster sm:text-5xl"
            >
              STORYTELLER IN MOTION
            </h2>
            <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-silver">
              {PROFILE.location}
            </p>
          </div>

          <div className="space-y-5 text-base leading-relaxed text-silver lg:col-span-7 md:text-lg">
            <p className="text-alabaster">{PROFILE.professionalIntro}</p>
            <p>{PROFILE.aboutBio}</p>
          </div>
        </div>

        {/* Experience Timeline */}
        <div className="border-t border-white/10 pt-20">
          <div className="mb-12">
            <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan-electric">
              06 // Experience
            </span>
            <h3 className="mt-3 font-display text-3xl font-bold uppercase tracking-editorial text-alabaster sm:text-4xl">
              PRODUCTION TIMELINE
            </h3>
          </div>

          <div className="relative space-y-8 border-l border-white/15 pl-6 md:pl-10">
            {EXPERIENCES.map((exp) => (
              <article
                key={`${exp.company}-${exp.period}`}
                className="relative rounded-2xl border border-white/10 bg-charcoal/70 p-6 md:p-8"
              >
                <span
                  aria-hidden="true"
                  className={`absolute -left-[31px] top-8 h-3 w-3 rounded-full border-2 border-obsidian md:-left-[47px] ${
                    exp.primary ? 'bg-cyan-electric shadow-[0_0_16px_#38bdf8]' : 'bg-silver'
                  }`}
                />
                <div className="flex flex-col justify-between gap-2 md:flex-row md:items-baseline">
                  <div>
                    <h4 className="font-display text-xl font-bold text-alabaster md:text-2xl">
                      {exp.role}
                    </h4>
                    <p className="mt-1 text-sm font-medium text-cyan-electric">{exp.company}</p>
                  </div>
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-silver">
                    {exp.period}
                  </span>
                </div>

                <ul className="mt-5 grid gap-2 text-sm text-silver sm:grid-cols-2">
                  {exp.responsibilities.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-cyan-electric" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>

        {/* Skills & Creative Toolkit */}
        <div className="border-t border-white/10 pt-20">
          <div className="mb-12">
            <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan-electric">
              07 // Skills & Creative Toolkit
            </span>
            <h3 className="mt-3 font-display text-3xl font-bold uppercase tracking-editorial text-alabaster sm:text-4xl">
              CRAFT & PIPELINE
            </h3>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.title}
                className="rounded-2xl border border-white/10 bg-charcoal/60 p-6 backdrop-blur-sm"
              >
                <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-cyan-electric">
                  {group.title}
                </h4>
                <ul className="mt-5 space-y-2.5 text-sm text-alabaster">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="border-b border-white/5 pb-2 last:border-none last:pb-0 text-silver transition-colors hover:text-alabaster"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
