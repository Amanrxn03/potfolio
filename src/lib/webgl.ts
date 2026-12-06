export interface QualityProfile {
  webglSupported: boolean;
  reducedMotion: boolean;
  tier: 'high' | 'medium' | 'low';
  dpr: [number, number];
  particleCount: number;
  enableShaders: boolean;
}

export function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export function getQualityProfile(): QualityProfile {
  if (typeof window === 'undefined') {
    return {
      webglSupported: false,
      reducedMotion: false,
      tier: 'low',
      dpr: [1, 1],
      particleCount: 0,
      enableShaders: false,
    };
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const webglSupported = detectWebGLSupport();
  const isSmallScreen = window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency || 4;
  const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4;

  if (!webglSupported || reducedMotion) {
    return {
      webglSupported,
      reducedMotion,
      tier: 'low',
      dpr: [1, 1],
      particleCount: 0,
      enableShaders: false,
    };
  }

  if (isSmallScreen || cores <= 4 || deviceMemory <= 4) {
    return {
      webglSupported: true,
      reducedMotion: false,
      tier: 'medium',
      dpr: [1, 1.5],
      particleCount: 420,
      enableShaders: true,
    };
  }

  return {
    webglSupported: true,
    reducedMotion: false,
    tier: 'high',
    dpr: [1, 2],
    particleCount: 1100,
    enableShaders: true,
  };
}
