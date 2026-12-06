import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Play } from 'lucide-react';
import type { PortfolioProject } from '../../types/portfolio';
import { formatDuration, formatResolutionBadge, isVerticalProject } from '../../lib/formatters';

interface ProjectCardProps {
  project: PortfolioProject;
  variant?: 'featured' | 'editorial' | 'compact';
  fillHeight?: boolean;
  index?: number;
}

export function ProjectCard({
  project,
  variant = 'editorial',
  fillHeight = false,
  index = 0,
}: ProjectCardProps) {
  const [hovered, setHovered] = useState(false);
  const [previewReady, setPreviewReady] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const cardRef = useRef<HTMLAnchorElement>(null);

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const vertical = isVerticalProject(project);
  const aspectClass =
    variant === 'featured'
      ? vertical
        ? 'aspect-[4/5]'
        : 'aspect-[16/10]'
      : vertical
        ? 'aspect-[3/4]'
        : 'aspect-video';

  const handlePointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (reducedMotion) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 5,
      ry: (px - 0.5) * 5,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const resetTilt = () => {
    setHovered(false);
    setPreviewReady(false);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  return (
    <Link
      ref={cardRef}
      to={`/project/${encodeURIComponent(project.id)}`}
      data-cursor="VIEW"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={resetTilt}
      onFocus={() => setHovered(true)}
      onBlur={resetTilt}
      onPointerMove={handlePointerMove}
      style={{
        transform: hovered
          ? `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-4px)`
          : 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)',
      }}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-charcoal/90 transition-all duration-300 ease-out hover:border-cyan-electric/45 hover:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.9)] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-electric ${
        fillHeight ? 'md:h-full' : ''
      }`}
    >
      {/* Dynamic cursor light sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(420px circle at ${tilt.gx}% ${tilt.gy}%, rgba(56,189,248,0.14), transparent 60%)`,
        }}
      />

      {/* Visual media container */}
      <div
        className={`relative w-full overflow-hidden bg-black ${
          fillHeight ? `${aspectClass} md:aspect-auto md:flex-1` : aspectClass
        }`}
      >
        <img
          src={project.thumbnailUrl}
          alt={project.title}
          loading="lazy"
          decoding="async"
          className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
            hovered && previewReady ? 'opacity-0' : 'opacity-100'
          }`}
        />

        {/* On-demand muted hover preview video (never loaded eagerly) */}
        {hovered && !reducedMotion && project.previewUrl && (
          <video
            src={project.previewUrl}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onCanPlay={() => setPreviewReady(true)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
              previewReady ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Cinematic dark gradient bottom vignette */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/15 to-transparent" />

        {/* Top badges */}
        <div className="absolute left-3 right-3 top-3 z-10 flex items-center justify-between gap-2">
          <span className="rounded-full border border-white/15 bg-obsidian/75 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-silver backdrop-blur-md">
            {project.category}
          </span>
          <span className="rounded-full border border-white/15 bg-obsidian/75 px-2.5 py-1 font-mono text-[10px] text-alabaster backdrop-blur-md">
            {formatDuration(project.duration)}
          </span>
        </div>

        {/* Center subtle play indicator */}
        <div className="pointer-events-none absolute bottom-3 right-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-obsidian/75 text-alabaster backdrop-blur-md transition duration-300 group-hover:border-cyan-electric group-hover:bg-cyan-electric group-hover:text-obsidian">
          <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
        </div>
      </div>

      {/* Editorial footer */}
      <div className="relative z-10 flex flex-col justify-between gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-silver/70">
              {String(index + 1).padStart(2, '0')} · {formatResolutionBadge(project)} · {project.aspectRatio}
              {project.year ? ` · ${project.year}` : ''}
            </span>
            <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug tracking-tight text-alabaster transition-colors group-hover:text-cyan-electric md:text-xl">
              {project.title}
            </h3>
          </div>
          <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-silver transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-electric" />
        </div>

        {project.description && (
          <p className="line-clamp-2 text-xs leading-relaxed text-silver">{project.description}</p>
        )}
      </div>
    </Link>
  );
}
