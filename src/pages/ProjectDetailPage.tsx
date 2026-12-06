import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ExternalLink, Film, HardDrive, Sparkles } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { catalog, getRelatedProjects } from '../data/catalog';
import { formatDuration, formatResolutionBadge, resolvePlaybackSource } from '../lib/formatters';
import { CinematicPlayer } from '../components/media/CinematicPlayer';
import { ProjectCard } from '../components/media/ProjectCard';

export function ProjectDetailPage({
  localMasterAvailable,
}: {
  localMasterAvailable: boolean;
}) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const project = catalog.projects.find((p) => p.id === id);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [id]);

  if (!project) {
    return (
      <main className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <h1 className="font-display text-4xl font-bold text-alabaster">Project Not Found</h1>
        <p className="mt-3 text-sm text-silver">
          The requested project identifier does not match any entry in the catalog.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-alabaster px-6 py-3 font-mono text-xs uppercase tracking-widest text-obsidian"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Portfolio</span>
        </Link>
      </main>
    );
  }

  const playback = resolvePlaybackSource(project, localMasterAvailable);
  const related = getRelatedProjects(project, 3);

  const specs = [
    { label: 'Category', value: project.category },
    { label: 'Duration', value: formatDuration(project.duration) },
    {
      label: 'Resolution',
      value: project.resolution ? `${project.resolution} (${formatResolutionBadge(project)})` : 'Unknown',
    },
    { label: 'Aspect Ratio', value: project.aspectRatio },
    { label: 'Frame Rate', value: project.fps ? `${project.fps} fps` : 'Standard' },
    {
      label: 'Format & Codec',
      value: `${project.format.toUpperCase()}${project.videoCodec ? ` · ${project.videoCodec}` : ''}`,
    },
    { label: 'Source File Size', value: `${project.fileSizeMB} MB` },
    { label: 'Year', value: project.year ? String(project.year) : 'Editable in catalog' },
  ];

  return (
    <motion.main
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35 }}
      className="relative z-10 min-h-screen px-6 pb-24 pt-28 md:px-10 md:pt-32"
    >
      <div className="mx-auto max-w-7xl">
        {/* Back bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('/#archive')}
            data-cursor="BACK"
            className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-charcoal/75 px-5 py-2.5 font-mono text-xs uppercase tracking-[0.18em] text-alabaster transition hover:border-cyan-electric hover:text-cyan-electric focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-electric"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Projects</span>
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-cyan-electric/35 bg-cyan-electric/10 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-electric">
              {project.category}
            </span>
            {project.featured && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-alabaster">
                <Sparkles className="h-3 w-3 text-cyan-electric" />
                <span>Featured</span>
              </span>
            )}
          </div>
        </div>

        {/* Title Header */}
        <div className="mb-8">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-silver">
            {project.sourceFolder} · {project.filename}
          </p>
          <h1 className="mt-3 font-display text-3xl font-extrabold uppercase leading-[0.98] tracking-editorial text-alabaster sm:text-5xl md:text-6xl">
            {project.title}
          </h1>
        </div>

        {/* Cinema Player */}
        <CinematicPlayer
          src={playback.src}
          poster={project.thumbnailUrl}
          title={project.title}
          aspectRatio={project.aspectRatio}
          isPreviewOnly={playback.isPreviewOnly}
          driveUrl={project.driveUrl}
          fallbackPreviewSrc={project.previewUrl}
        />

        {/* Editorial Case Study Details */}
        <div className="mt-14 grid gap-10 border-t border-white/10 pt-12 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.24em] text-cyan-electric">
                Project Notes
              </span>
              <p className="mt-4 text-base leading-relaxed text-silver md:text-lg">
                {project.description ? (
                  project.description
                ) : (
                  <span className="italic text-silver/70">
                    Editable project description placeholder — add creative brief, story notes, or
                    editing breakdown for &ldquo;{project.filename}&rdquo; in{' '}
                    <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs not-italic text-alabaster">
                      src/data/projects.catalog.json
                    </code>
                    .
                  </span>
                )}
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-charcoal/70 p-6">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver">
                  Role & Contribution
                </span>
                <p className="mt-3 text-sm leading-relaxed text-alabaster">
                  {project.role || 'Editable placeholder (e.g. Video Editor, Cinematographer, Colorist)'}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-charcoal/70 p-6">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver">
                  Production & Editing Toolkit
                </span>
                {project.tools.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {project.tools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-xs text-alabaster"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-silver/70">
                    Editable tools list in catalog (e.g. DaVinci Resolve, Premiere Pro).
                  </p>
                )}
              </div>
            </div>

            {/* External Reference & Delivery Status */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-charcoal/60 p-5">
              <div className="flex items-center gap-3">
                <HardDrive className="h-5 w-5 text-cyan-electric" />
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-alabaster">
                    Stream Source: {playback.mode.replace(/-/g, ' ')}
                  </p>
                  <p className="text-xs text-silver">
                    {project.hostingMode === 'preview-plus-external-cdn'
                      ? 'Raw master queued in external-hosting-manifest.json for CDN delivery.'
                      : 'Web-optimized H.264 stream ready for playback.'}
                  </p>
                </div>
              </div>

              {project.driveUrl && (
                <a
                  href={project.driveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-cyan-electric/50 bg-cyan-electric/10 px-4 py-2 font-mono text-xs text-cyan-electric transition hover:bg-cyan-electric hover:text-obsidian"
                >
                  <span>Google Drive Reference</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>

          {/* Technical Specs Table */}
          <aside className="lg:col-span-5">
            <div className="rounded-2xl border border-white/10 bg-charcoal/80 p-6 md:p-8">
              <div className="mb-6 flex items-center gap-2.5">
                <Film className="h-4 w-4 text-cyan-electric" />
                <h2 className="font-mono text-xs uppercase tracking-[0.22em] text-alabaster">
                  Technical Metadata
                </h2>
              </div>
              <dl className="divide-y divide-white/10 text-sm">
                {specs.map((spec) => (
                  <div key={spec.label} className="flex items-center justify-between gap-4 py-3">
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-silver">
                      {spec.label}
                    </dt>
                    <dd className="text-right font-mono text-xs text-alabaster">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </div>

        {/* Related Projects */}
        {related.length > 0 && (
          <section className="mt-24 border-t border-white/10 pt-16" aria-labelledby="related-heading">
            <div className="mb-10 flex items-end justify-between">
              <div>
                <span className="font-mono text-xs uppercase tracking-[0.24em] text-cyan-electric">
                  Continue Exploring
                </span>
                <h2
                  id="related-heading"
                  className="mt-2 font-display text-3xl font-bold uppercase tracking-editorial text-alabaster"
                >
                  RELATED CUTS
                </h2>
              </div>
              <Link
                to="/#archive"
                className="font-mono text-xs uppercase tracking-widest text-silver hover:text-cyan-electric"
              >
                View Full Archive
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {related.map((item, idx) => (
                <ProjectCard key={item.id} project={item} variant="editorial" index={idx} />
              ))}
            </div>
          </section>
        )}
      </div>
    </motion.main>
  );
}
