import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Volume2, VolumeX, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PROFILE } from '../../data/profile';
import { ambientAudio } from '../../lib/ambientAudio';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'work', label: 'Work' },
  { id: 'showreel', label: 'Showreel' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
] as const;

export function Navbar({ activeSection }: { activeSection: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    return ambientAudio.subscribe(setAudioOn);
  }, []);

  const handleNavClick = (sectionId: string) => {
    setMenuOpen(false);
    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleToggleAudio = async () => {
    const next = await ambientAudio.toggle();
    setAudioOn(next);
  };

  return (
    <>
      <header
        className={`fixed left-0 right-0 top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'border-b border-white/10 bg-obsidian/80 backdrop-blur-md'
            : 'bg-gradient-to-b from-obsidian/80 to-transparent'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-10">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="group flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-electric"
            data-cursor="HOME"
          >
            <span className="h-2 w-2 rounded-full bg-cyan-electric shadow-[0_0_12px_#38bdf8] transition-transform group-hover:scale-125" />
            <span className="font-display text-sm font-bold tracking-[0.18em] text-alabaster md:text-base">
              {PROFILE.name}
            </span>
          </button>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = location.pathname === '/' && activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`relative py-1 font-mono text-xs uppercase tracking-[0.2em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-electric ${
                    isActive ? 'text-alabaster' : 'text-silver hover:text-alabaster'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-dot"
                      className="absolute -bottom-1 left-0 right-0 h-[1px] bg-cyan-electric"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleToggleAudio}
              data-audio-toggle
              aria-label={audioOn ? 'Mute background music' : 'Play background music'}
              aria-pressed={audioOn}
              className={`flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-electric ${
                audioOn
                  ? 'border-cyan-electric/60 bg-cyan-electric/10 text-alabaster shadow-[0_0_18px_rgba(56,189,248,0.2)]'
                  : 'border-white/15 bg-white/[0.03] text-silver hover:border-cyan-electric/50 hover:text-alabaster'
              }`}
              data-cursor="AUDIO"
            >
              {audioOn ? (
                <>
                  <Volume2 className="h-3.5 w-3.5 animate-pulse text-cyan-electric" />
                  <span className="hidden sm:inline">Sound On</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sound Off</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-alabaster transition hover:border-cyan-electric/60 md:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-electric"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 flex flex-col justify-center bg-obsidian/95 px-8 backdrop-blur-xl md:hidden"
          >
            <nav className="flex flex-col gap-6" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className="flex items-baseline gap-4 text-left font-display text-3xl font-bold uppercase tracking-tight text-alabaster transition hover:text-cyan-electric"
                >
                  <span className="font-mono text-xs text-cyan-electric">0{idx + 1}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
            <div className="mt-12 border-t border-white/10 pt-6 font-mono text-xs text-silver">
              <p>{PROFILE.location}</p>
              <a
                href={PROFILE.links.linkedin}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block text-cyan-electric underline"
              >
                LinkedIn Profile
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
