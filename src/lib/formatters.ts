import type { PortfolioProject } from '../types/portfolio';

export function formatDuration(seconds: number | null | undefined): string {
  if (!seconds || Number.isNaN(seconds)) return '--:--';
  const total = Math.round(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatResolutionBadge(project: PortfolioProject): string {
  const maxDim = Math.max(project.width || 0, project.height || 0);
  if (maxDim >= 3840) return '4K';
  if (maxDim >= 2560) return '2.5K';
  if (maxDim >= 1920) return '1080p';
  if (maxDim >= 1280) return '720p';
  return project.resolution || project.format.toUpperCase();
}

export function isVerticalProject(project: PortfolioProject): boolean {
  if (project.width && project.height) {
    return project.height > project.width;
  }
  return project.aspectRatio === '9:16' || project.aspectRatio === '3:4' || project.aspectRatio === '4:5';
}

export interface ResolvedVideoSource {
  src: string;
  mode: 'cdn' | 'local-optimized' | 'dev-master' | 'preview-fallback';
  isPreviewOnly: boolean;
}

export function resolvePlaybackSource(
  project: PortfolioProject,
  localMasterAvailable: boolean
): ResolvedVideoSource {
  if (project.cdnUrl) {
    return { src: project.cdnUrl, mode: 'cdn', isPreviewOnly: false };
  }
  if (project.videoUrl) {
    return { src: project.videoUrl, mode: 'local-optimized', isPreviewOnly: false };
  }
  if (localMasterAvailable) {
    return { src: `/local-media/${encodeURIComponent(project.id)}`, mode: 'dev-master', isPreviewOnly: false };
  }
  return { src: project.previewUrl, mode: 'preview-fallback', isPreviewOnly: true };
}
