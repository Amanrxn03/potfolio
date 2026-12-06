import { useEffect, useRef, useState } from 'react';

export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string>('');
  const [isActive, setIsActive] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isTouch || reduced) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;
    let activeMagneticEl: HTMLElement | null = null;

    const resetMagnetic = () => {
      if (activeMagneticEl) {
        activeMagneticEl.style.transform = '';
        activeMagneticEl = null;
      }
    };

    const onMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const magnetic = target?.closest('[data-magnetic]') as HTMLElement | null;
      if (magnetic) {
        if (activeMagneticEl && activeMagneticEl !== magnetic) {
          activeMagneticEl.style.transform = '';
        }
        activeMagneticEl = magnetic;
        const rect = magnetic.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        magnetic.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      } else {
        resetMagnetic();
      }

      const interactive = target?.closest('[data-cursor], a, button, [role="button"]') as HTMLElement | null;
      if (interactive) {
        const customLabel = interactive.getAttribute('data-cursor') || '';
        setLabel(customLabel);
        setIsActive(true);
      } else {
        setLabel('');
        setIsActive(false);
      }
    };

    const onLeave = () => {
      resetMagnetic();
      setVisible(false);
    };

    const onClick = () => {
      resetMagnetic();
      setLabel('');
      setIsActive(false);
    };

    const tick = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('click', onClick, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('click', onClick);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="custom-cursor-layer pointer-events-none fixed inset-0 z-50" aria-hidden="true">
      <div
        ref={glowRef}
        className="fixed left-0 top-0 h-56 w-56 rounded-full bg-cyan-electric/[0.06] blur-3xl transition-opacity duration-300"
      />
      <div
        ref={ringRef}
        className={`fixed left-0 top-0 flex items-center justify-center rounded-full border transition-[width,height,border-color,background-color] duration-200 ${
          label
            ? 'h-16 w-16 border-cyan-electric/70 bg-cyan-electric/15 backdrop-blur-sm'
            : isActive
              ? 'h-11 w-11 border-alabaster/60 bg-alabaster/5'
              : 'h-8 w-8 border-alabaster/30'
        }`}
      >
        {label && (
          <span className="font-mono text-[10px] font-medium tracking-[0.2em] text-alabaster">
            {label}
          </span>
        )}
      </div>
      <div
        ref={dotRef}
        className={`fixed left-0 top-0 rounded-full bg-cyan-electric transition-transform duration-150 ${
          label ? 'h-1 w-1 opacity-0' : 'h-1.5 w-1.5 opacity-95'
        }`}
      />
    </div>
  );
}
