import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLocation } from 'react-router-dom';
import { catalog, getCategoryCounts, getFeaturedProjects } from '../data/catalog';
import { AboutExperienceSection } from '../components/sections/AboutExperienceSection';
import { ContactSection } from '../components/sections/ContactSection';
import { GallerySection } from '../components/sections/GallerySection';
import { HeroSection } from '../components/sections/HeroSection';
import { IntroSection } from '../components/sections/IntroSection';
import { SelectedWorkSection } from '../components/sections/SelectedWorkSection';
import { ShowreelSection } from '../components/sections/ShowreelSection';

export function HomePage({ onSectionChange }: { onSectionChange: (id: string) => void }) {
  const counts = getCategoryCounts();
  const featured = getFeaturedProjects();
  const location = useLocation();

  // Scroll reliably after AnimatePresence mounts HomePage when returning via /#section
  useEffect(() => {
    const hash = location.hash?.slice(1);
    const raf = requestAnimationFrame(() => {
      if (hash) {
        const target = document.getElementById(hash);
        target?.scrollIntoView({ behavior: 'auto' });
      }
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(raf);
  }, [location.hash]);

  useEffect(() => {
    const sectionIds = ['home', 'work', 'archive', 'showreel', 'about', 'contact'];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id === 'archive' ? 'work' : entry.target.id;
            onSectionChange(id);
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0.05 }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [onSectionChange]);

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="relative z-10"
    >
      <HeroSection totalProjects={counts.total} />
      <IntroSection counts={counts} />
      <SelectedWorkSection featuredProjects={featured} />
      <GallerySection projects={catalog.projects} />
      <ShowreelSection showreel={catalog.showreel} />
      <AboutExperienceSection />
      <ContactSection />
    </motion.main>
  );
}
