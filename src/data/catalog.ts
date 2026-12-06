import rawCatalog from './projects.catalog.json';
import type { PortfolioCatalog, PortfolioProject } from '../types/portfolio';

export const catalog = rawCatalog as unknown as PortfolioCatalog;

const FEATURED_PRIORITY_ORDER = [
  'cine-lv-0-20250815015419',
  'cine-lv-0-20241106110739',
  'ads-plush-homes-2-2',
  'ads-mayank-berry-s-video-oct-6-2026',
  'pod-bhavna-jii-podcast-video-4',
  'reel-vn20221107-191328',
  'cine-0630-1',
  'cine-lv-0-20260126191025-1',
];

export function getFeaturedProjects(): PortfolioProject[] {
  const explicitlyFeatured = catalog.projects.filter((p) => p.featured);
  if (explicitlyFeatured.length > 0) {
    return [...explicitlyFeatured].sort((a, b) => {
      const ia = FEATURED_PRIORITY_ORDER.indexOf(a.id);
      const ib = FEATURED_PRIORITY_ORDER.indexOf(b.id);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return 0;
    });
  }
  // Safe fallback if catalog hasn't flagged featured items yet: pick 1 per category
  const seenCats = new Set<string>();
  const picks: PortfolioProject[] = [];
  for (const p of catalog.projects) {
    if (!seenCats.has(p.categorySlug)) {
      seenCats.add(p.categorySlug);
      picks.push(p);
    }
  }
  return picks.slice(0, 6);
}

export function getRelatedProjects(project: PortfolioProject, limit = 3): PortfolioProject[] {
  const sameCategory = catalog.projects.filter(
    (p) => p.id !== project.id && p.categorySlug === project.categorySlug
  );
  const others = catalog.projects.filter(
    (p) => p.id !== project.id && p.categorySlug !== project.categorySlug && p.featured
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export function getCategoryCounts() {
  let ads = 0;
  let cinema = 0;
  let podcasts = 0;
  let reels = 0;
  for (const p of catalog.projects) {
    if (p.categorySlug === 'ads-promotional') ads++;
    else if (p.categorySlug === 'cinematography') cinema++;
    else if (p.categorySlug === 'podcast-editing') podcasts++;
    else if (p.categorySlug === 'reels-short-form') reels++;
  }
  return {
    total: catalog.projects.length,
    ads,
    cinema,
    podcasts,
    reels,
  };
}
