import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatDuration } from '../../lib/formatters';
import { ambientAudio } from '../../lib/ambientAudio';

interface CinematicPlayerProps {
  src: string;
  poster?: string;
  title: string;
  aspectRatio?: string;
  isPreviewOnly?: boolean;
  driveUrl?: string;
  fallbackPreviewSrc?: string;
}

export function CinematicPlayer({
  src,
  poster,
  title,
  aspectRatio = '16:9',
  isPreviewOnly = false,
  driveUrl,
  fallbackPreviewSrc,
}: CinematicPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [activeSrc, setActiveSrc] = useState(src);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    setActiveSrc(src);
    setPlaying(false);
    setLoading(true);
    setErrorMsg(null);
    setCurrentTime(0);
    setUsingFallback(false);
  }, [src]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Softly duck looping background music while an unmuted portfolio video plays
  useEffect(() => {
    ambientAudio.setDucked(playing && !muted);
    return () => {
      ambientAudio.setDucked(false);
    };
  }, [playing, muted]);

  const togglePlay = useCallback(async () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      try {
        await vid.play();
        setPlaying(true);
        setErrorMsg(null);
      } catch {
        setErrorMsg('Playback blocked by browser policy. Press Play to retry.');
      }
    } else {
      vid.pause();
      setPlaying(false);
    }
  }, []);

  const toggleMute = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setMuted(vid.muted);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      // Ignore fullscreen denial on restricted embeds
    }
  }, []);

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vid = videoRef.current;
    if (!vid) return;
    const next = Number(e.target.value);
    vid.currentTime = next;
    setCurrentTime(next);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target instanceof HTMLInputElement) return;
    if (e.code === 'Space' || e.key.toLowerCase() === 'k') {
      e.preventDefault();
      togglePlay();
    } else if (e.key.toLowerCase() === 'm') {
      e.preventDefault();
      toggleMute();
    } else if (e.key.toLowerCase() === 'f') {
      e.preventDefault();
      toggleFullscreen();
    } else if (e.key === 'ArrowRight' && videoRef.current) {
      e.preventDefault();
      videoRef.current.currentTime = Math.min(duration, videoRef.current.currentTime + 5);
    } else if (e.key === 'ArrowLeft' && videoRef.current) {
      e.preventDefault();
      videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 5);
    }
  };

  const handleVideoError = () => {
    setLoading(false);
    if (!usingFallback && fallbackPreviewSrc && activeSrc !== fallbackPreviewSrc) {
      setUsingFallback(true);
      setActiveSrc(fallbackPreviewSrc);
      setErrorMsg(null);
      return;
    }
    setErrorMsg('Unable to decode video stream in this browser.');
  };

  const [aw, ah] = aspectRatio.split(':').map(Number);
  const isVertical = Boolean(aw && ah && ah > aw);

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label={`Video player for ${title}`}
      className="group relative flex w-full flex-col overflow-hidden rounded-2xl border border-white/15 bg-charcoal shadow-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-electric"
    >
      <div
        className={`relative flex w-full items-center justify-center bg-black ${
          isFullscreen
            ? 'h-full flex-1'
            : isVertical
              ? 'max-h-[76vh] min-h-[380px] py-2'
              : 'aspect-video max-h-[76vh]'
        }`}
      >
        <video
          ref={videoRef}
          src={activeSrc}
          poster={poster}
          playsInline
          preload="metadata"
          muted={muted}
          onClick={togglePlay}
          onLoadStart={() => setLoading(true)}
          onLoadedData={() => setLoading(false)}
          onCanPlay={() => setLoading(false)}
          onCanPlayThrough={() => setLoading(false)}
          onWaiting={() => setLoading(true)}
          onPlaying={() => {
            setLoading(false);
            setPlaying(true);
          }}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onLoadedMetadata={(e) => {
            setDuration(e.currentTarget.duration || 0);
            setLoading(false);
          }}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onError={handleVideoError}
          className={`max-h-[74vh] w-auto cursor-pointer object-contain ${
            isFullscreen ? 'h-full w-full max-h-none' : isVertical ? 'h-[70vh]' : 'h-full w-full'
          }`}
        />

        {loading && !errorMsg && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/30">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-cyan-electric" />
          </div>
        )}

        {!playing && !errorMsg && (
          <button
            type="button"
            onClick={togglePlay}
            aria-label={`Play ${title}`}
            data-cursor="PLAY"
            className="absolute inset-0 flex items-center justify-center bg-black/25 transition hover:bg-black/15 focus:outline-none"
          >
            <span className="flex h-20 w-20 items-center justify-center rounded-full border border-white/25 bg-obsidian/80 text-alabaster shadow-[0_0_40px_rgba(56,189,248,0.25)] backdrop-blur-md transition duration-300 group-hover:scale-110 group-hover:border-cyan-electric">
              <Play className="ml-1 h-7 w-7 fill-alabaster" />
            </span>
          </button>
        )}

        {(isPreviewOnly || usingFallback) && (
          <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-cyan-electric/35 bg-obsidian/85 px-3 py-1.5 font-mono text-[11px] text-cyan-electric backdrop-blur-md">
            <span>4.5s Optimized Preview</span>
            {driveUrl && (
              <a
                href={driveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 underline hover:text-alabaster"
              >
                <span>Master on Drive</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        )}

        {errorMsg && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-obsidian/90 p-6 text-center">
            <AlertCircle className="h-8 w-8 text-cyan-electric" />
            <p className="max-w-md text-sm text-silver">{errorMsg}</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setLoading(true);
                  videoRef.current?.load();
                }}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 font-mono text-xs text-alabaster hover:border-cyan-electric"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Retry Stream</span>
              </button>
              {driveUrl && (
                <a
                  href={driveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-cyan-electric px-4 py-2 font-mono text-xs font-medium text-obsidian"
                >
                  <span>Open Drive Source</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center gap-3 border-t border-white/10 bg-obsidian/95 px-4 py-3 text-xs">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? 'Pause video' : 'Play video'}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-alabaster transition hover:border-cyan-electric hover:text-cyan-electric"
        >
          {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="ml-0.5 h-3.5 w-3.5" />}
        </button>

        <span className="font-mono text-[11px] tabular-nums text-silver">
          {formatDuration(currentTime)} / {formatDuration(duration)}
        </span>

        <input
          type="range"
          min={0}
          max={duration || 100}
          step={0.1}
          value={Math.min(currentTime, duration || 100)}
          onChange={handleSeek}
          aria-label="Seek video timeline"
          className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-white/15 accent-cyan-electric"
        />

        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? 'Unmute video' : 'Mute video'}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-alabaster transition hover:border-cyan-electric hover:text-cyan-electric"
        >
          {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-alabaster transition hover:border-cyan-electric hover:text-cyan-electric"
        >
          {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
        </button>
      </div>
    </div>
  );
}
