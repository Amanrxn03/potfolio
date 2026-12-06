import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, SlidersHorizontal } from 'lucide-react';
import { CATEGORIES } from '../../data/profile';
import type { CategorySlug, PortfolioProject } from '../../types/portfolio';
import { isVerticalProject } from '../../lib/formatters';
import { ProjectCard } from '../media/ProjectCard';

const PAGE_SIZE = 18;

export function GallerySection({ projects }: { projects: PortfolioProject[] }) {
  const [activeCategory, setActiveCategory] = useState<CategorySlug>('all');
  const [orientationFilter, setOrientationFilter] = useState<'all' | 'landscape' | 'vertical'>('all');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (activeCategory !== 'all') {
        const matchesPrimary = p.categorySlug === activeCategory;
        const matchesExtra = p.extraCategories.some(
          (ec) => ec.toLowerCase() === activeCategory || ec === p.category
        );
        if (!matchesPrimary && !matchesExtra) return false;
      }

      if (orientationFilter === 'vertical' && !isVerticalProject(p)) return false;
      if (orientationFilter === 'landscape' && isVerticalProject(p)) return false;

      if (q) {
        const haystack = `${p.title} ${p.filename} ${p.category} ${p.description} ${p.year ?? ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [projects, activeCategory, orientationFilter, query]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategorySlug, number> = {
      all: projects.length,
      'ads-promotional': 0,
      cinematography: 0,
      'podcast-editing': 0,
      'reels-short-form': 0,
    };
    for (const p of projects) {
      counts[p.categorySlug] = (counts[p.categorySlug] || 0) + 1;
    }
    return counts;
  }, [projects]);

  const visibleProjects = filtered.slice(0, visibleCount);
  const activeMeta = CATEGORIES.find((c) => c.slug === activeCategory);

  const handleCategoryChange = (slug: CategorySlug) => {
    setActiveCategory(slug);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <section
      id="archive"
      aria-labelledby="gallery-heading"
      className="relative border-t border-white/10 px-6 py-24 md:px-10 md:py-32"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan-electric">
              03 // Complete Archive
            </span>
            <h2
              id="gallery-heading"
              className="mt-3 font-display text-4xl font-bold uppercase tracking-editorial text-alabaster sm:text-5xl"
            >
              PROJECT INDEX
            </h2>
            {activeMeta && (
              <p className="mt-3 max-w-2xl text-sm text-silver">{activeMeta.description}</p>
            )}
          </div>

          {/* Search & aspect toggle */}
          <div className="flex flex-wrap items-center gap-3">
            <label className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-silver" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder="Search title, year, or file..."
                aria-label="Filter projects by title, filename, or year"
                className="w-56 rounded-full border border-white/15 bg-charcoal/80 py-2 pl-9 pr-4 text-xs text-alabaster placeholder:text-silver/60 focus:border-cyan-electric focus:outline-none"
              />
            </label>

            <div className="flex items-center rounded-full border border-white/15 bg-charcoal/80 p-1">
              <SlidersHorizontal className="mx-2 h-3.5 w-3.5 text-silver" aria-hidden="true" />
              {(['all', 'landscape', 'vertical'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setOrientationFilter(mode);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                    orientationFilter === mode
                      ? 'bg-alabaster text-obsidian'
                      : 'text-silver hover:text-alabaster'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Portfolio Categories"
          className="mb-10 flex flex-wrap gap-2.5 border-b border-white/10 pb-6"
        >
          {CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                role="tab"
                aria-selected={isSelected}
                type="button"
                onClick={() => handleCategoryChange(cat.slug)}
                data-cursor="FILTER"
                className={`relative inline-flex items-center gap-2 rounded-full border px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-electric ${
                  isSelected
                    ? 'border-cyan-electric bg-cyan-electric text-obsidian font-semibold'
                    : 'border-white/15 bg-charcoal/60 text-silver hover:border-white/35 hover:text-alabaster'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    isSelected ? 'bg-obsidian/20 text-obsidian' : 'bg-white/10 text-silver'
                  }`}
                >
                  {categoryCounts[cat.slug]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Grid */}
        {visibleProjects.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-charcoal/50 p-12 text-center">
            <p className="font-display text-xl text-alabaster">No matching cuts found.</p>
            <p className="mt-2 text-sm text-silver">
              Try clearing the search query or switching back to all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setOrientationFilter('all');
                setQuery('');
              }}
              className="mt-5 rounded-full border border-cyan-electric/50 px-5 py-2 font-mono text-xs uppercase tracking-widest text-cyan-electric hover:bg-cyan-electric hover:text-obsidian"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {visibleProjects.map((project, idx) => (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.28 }}
                >
                  <ProjectCard project={project} variant="editorial" index={idx} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Progressive load more to keep initial browser DOM & decoding snappy */}
        {filtered.length > visibleProjects.length && (
          <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              data-cursor="LOAD"
              className="rounded-full border border-white/20 bg-charcoal px-7 py-3.5 font-mono text-xs uppercase tracking-[0.2em] text-alabaster transition hover:border-cyan-electric hover:text-cyan-electric focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-electric"
            >
              Load More ({filtered.length - visibleProjects.length} remaining)
            </button>
            <button
              type="button"
              onClick={() => setVisibleCount(filtered.length)}
              className="rounded-full border border-white/10 px-6 py-3.5 font-mono text-xs uppercase tracking-[0.2em] text-silver transition hover:border-white/30 hover:text-alabaster"
            >
              View All {filtered.length}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
