import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { CustomCursor } from './components/effects/CustomCursor';
import { Navbar } from './components/layout/Navbar';
import { ambientAudio } from './lib/ambientAudio';
import { getQualityProfile } from './lib/webgl';
import { HomePage } from './pages/HomePage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';

const AmbientStageCanvas = lazy(() =>
  import('./components/three/AmbientStageCanvas').then((m) => ({ default: m.AmbientStageCanvas }))
);

gsap.registerPlugin(ScrollTrigger);

function AppShell() {
  const [activeSection, setActiveSection] = useState('home');
  const [localMasterAvailable, setLocalMasterAvailable] = useState(false);
  const [canLoad3D] = useState(() => {
    const q = getQualityProfile();
    return q.webglSupported && !q.reducedMotion;
  });
  const scrollProgressRef = useRef(0);
  const location = useLocation();

  // Attempt automatic looping background music on visit (unlocks on first interaction if browser blocks autoplay)
  useEffect(() => {
    return ambientAudio.initAutoplay();
  }, []);

  // Detect whether Vite dev local master streaming middleware is available
  useEffect(() => {
    fetch('/local-media-check')
      .then((res) => (res.ok ? res.json() : { available: false }))
      .then((data) => setLocalMasterAvailable(Boolean(data?.available)))
      .catch(() => setLocalMasterAvailable(false));
  }, []);

  // Initialize Lenis smooth scroll synchronized with GSAP ScrollTrigger & WebGL depth ref
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      const onScroll = () => {
        const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        scrollProgressRef.current = window.scrollY / docH;
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', (e: { progress?: number }) => {
      scrollProgressRef.current = e.progress ?? 0;
      ScrollTrigger.update();
    });

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  const fallbackBackdrop = (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,rgba(56,189,248,0.14),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(15,23,42,0.5),#050507_70%)]"
    />
  );

  return (
    <div className="relative min-h-screen bg-obsidian text-alabaster">
      {canLoad3D ? (
        <Suspense fallback={fallbackBackdrop}>
          <AmbientStageCanvas scrollProgressRef={scrollProgressRef} />
        </Suspense>
      ) : (
        fallbackBackdrop
      )}
      <CustomCursor />
      <Navbar activeSection={activeSection} />

      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<HomePage onSectionChange={setActiveSection} />} />
          <Route
            path="/project/:id"
            element={<ProjectDetailPage localMasterAvailable={localMasterAvailable} />}
          />
          <Route path="*" element={<HomePage onSectionChange={setActiveSection} />} />
        </Routes>
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
