export type CategorySlug =
  | 'all'
  | 'ads-promotional'
  | 'cinematography'
  | 'podcast-editing'
  | 'reels-short-form';

export interface PortfolioProject {
  id: string;
  filename: string;
  title: string;
  category: string;
  categorySlug: Exclude<CategorySlug, 'all'>;
  extraCategories: string[];
  sourceFolder: string;
  relativeSubpath: string;
  thumbnailUrl: string;
  previewUrl: string;
  videoUrl: string;
  cdnUrl: string;
  hostingMode: 'local-optimized' | 'local-optimized-cdn-recommended' | 'preview-plus-external-cdn';
  duration: number | null;
  width: number | null;
  height: number | null;
  resolution: string | null;
  aspectRatio: string;
  fps: number | null;
  format: string;
  videoCodec: string | null;
  audioCodec: string | null;
  fileSizeBytes: number;
  fileSizeMB: number;
  year: number | null;
  description: string;
  role: string;
  tools: string[];
  featured: boolean;
  driveUrl: string;
  sha256: string;
}

export interface CompanionAsset {
  filename: string;
  sourceFolder: string;
  relativeSubpath: string;
  format: string;
  fileSizeMB: number;
  driveUrl: string;
  note: string;
}

export interface DuplicateRecord {
  sha256: string;
  keptId: string;
  keptSource: string;
  skippedSource: string;
}

export interface ShowreelConfig {
  available: boolean;
  videoUrl: string;
  posterUrl: string;
  expectedLocation: string;
}

export interface PortfolioCatalog {
  generatedAt: string;
  driveFolderUrl: string;
  showreel: ShowreelConfig;
  stats: {
    scannedFolders: number;
    totalVideosFound: number;
    uniqueVideos: number;
    duplicatesSkipped: number;
    thumbnailsGenerated: number;
    previewsGenerated: number;
    webVideosGenerated: number;
    needsExternalHosting: number;
    companionImages: number;
    newProjectsAdded: number;
    existingProjectsPreserved: number;
  };
  projects: PortfolioProject[];
  companionAssets: CompanionAsset[];
  duplicates: DuplicateRecord[];
  driveOnlyReferences: Array<{
    folder: string;
    items: Array<{ name: string; mimeType: string; driveUrl: string }>;
    note: string;
  }>;
  failedFiles: Array<{ file: string; reason: string }>;
}

export interface CategoryMeta {
  slug: CategorySlug;
  label: string;
  shortLabel: string;
  description: string;
}
