'use client';

import { useEffect, useRef, useState } from 'react';
import { Disc3, Music, Pause, Play, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';

interface MusicPlayerProps {
  autoPlaySignal: number;
  isDancing: boolean;
  onPlayingChange?: (playing: boolean) => void;
}

const MAIN_SONG_START_SECONDS = 8; // Skip starting 8 seconds of Banjaree
const FADE_DURATION_MS = 850;

export function MusicPlayer({
  autoPlaySignal,
  isDancing,
  onPlayingChange,
}: MusicPlayerProps) {
  const mainAudioRef = useRef<HTMLAudioElement | null>(null);
  const danceAudioRef = useRef<HTMLAudioElement | null>(null);
  const savedMainTimeRef = useRef<number>(MAIN_SONG_START_SECONDS);
  const fadeRafRef = useRef<number | null>(null);
  const userEnabledRef = useRef<boolean>(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [mainVolume, setMainVolume] = useState(0.6);
  const [danceVolume, setDanceVolume] = useState(0.7);
  const [muted, setMuted] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [missingMain, setMissingMain] = useState(false);
  const [missingDance, setMissingDance] = useState(false);
  const [activeScene, setActiveScene] = useState<'main' | 'dance'>('main');

  const mainVolumeRef = useRef(mainVolume);
  const danceVolumeRef = useRef(danceVolume);
  const mutedRef = useRef(muted);
  mainVolumeRef.current = mainVolume;
  danceVolumeRef.current = danceVolume;
  mutedRef.current = muted;

  const cancelFade = () => {
    if (fadeRafRef.current !== null) {
      cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  };

  const runCrossfade = (
    from: HTMLAudioElement | null,
    to: HTMLAudioElement | null,
    toTargetVol: number,
    onDone?: () => void
  ) => {
    cancelFade();
    const startTime = performance.now();
    const startFromVol = from ? from.volume : 0;
    const startToVol = to ? to.volume : 0;

    const step = (now: number) => {
      const p = Math.min(1, (now - startTime) / FADE_DURATION_MS);
      // Smooth ease-in-out curve
      const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;

      if (from) {
        from.volume = Math.max(0, startFromVol * (1 - ease));
      }
      if (to) {
        const dest = mutedRef.current ? 0 : toTargetVol;
        to.volume = Math.max(0, Math.min(1, startToVol + (dest - startToVol) * ease));
      }

      if (p < 1) {
        fadeRafRef.current = requestAnimationFrame(step);
      } else {
        fadeRafRef.current = null;
        if (from) from.pause();
        onDone?.();
      }
    };

    fadeRafRef.current = requestAnimationFrame(step);
  };

  // Sync manual volume adjustments immediately on whichever track is active
  useEffect(() => {
    if (activeScene === 'main' && mainAudioRef.current) {
      mainAudioRef.current.volume = muted ? 0 : mainVolume;
    }
    if (activeScene === 'dance' && danceAudioRef.current) {
      danceAudioRef.current.volume = muted ? 0 : danceVolume;
    }
  }, [mainVolume, danceVolume, muted, activeScene]);

  useEffect(() => {
    onPlayingChange?.(isPlaying);
  }, [isPlaying, onPlayingChange]);

  // Keep main song (Banjaree) starting cleanly at 0:08 (skipping the first 8 seconds)
  const handleMainTimeUpdate = () => {
    const main = mainAudioRef.current;
    if (!main) return;
    if (main.currentTime < MAIN_SONG_START_SECONDS - 0.25) {
      main.currentTime = MAIN_SONG_START_SECONDS;
    }
    if (!isDancing) {
      savedMainTimeRef.current = Math.max(MAIN_SONG_START_SECONDS, main.currentTime);
    }
  };

  // Smooth transition when entering/exiting the Dance Stage
  useEffect(() => {
    const main = mainAudioRef.current;
    const dance = danceAudioRef.current;
    if (!main || !dance) return;

    if (isDancing) {
      setActiveScene('dance');
      if (!userEnabledRef.current || !isPlaying) return;

      // Save main song playback position before pausing!
      savedMainTimeRef.current = Math.max(MAIN_SONG_START_SECONDS, main.currentTime);

      if (!missingDance) {
        dance.currentTime = 0;
        dance.volume = 0;
        void dance
          .play()
          .then(() => {
            runCrossfade(main, dance, danceVolumeRef.current);
          })
          .catch(() => {
            setActiveScene('main');
          });
      }
    } else {
      setActiveScene('main');
      if (!userEnabledRef.current || !isPlaying) return;

      if (!missingMain) {
        const resumeAt = Math.max(MAIN_SONG_START_SECONDS, savedMainTimeRef.current);
        if (Math.abs(main.currentTime - resumeAt) > 0.25) {
          main.currentTime = resumeAt;
        }
        main.volume = 0;
        void main
          .play()
          .then(() => {
            runCrossfade(dance, main, mainVolumeRef.current);
          })
          .catch(() => {});
      } else {
        runCrossfade(dance, null, 0);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDancing]);

  const startActiveTrack = async () => {
    const target = isDancing ? danceAudioRef.current : mainAudioRef.current;
    const other = isDancing ? mainAudioRef.current : danceAudioRef.current;
    if (!target) return;

    try {
      other?.pause();
      if (!isDancing && target.currentTime < MAIN_SONG_START_SECONDS) {
        target.currentTime = Math.max(MAIN_SONG_START_SECONDS, savedMainTimeRef.current);
      }
      target.volume = mutedRef.current
        ? 0
        : isDancing
        ? danceVolumeRef.current
        : mainVolumeRef.current;
      await target.play();
      userEnabledRef.current = true;
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };

  // Start on first user gesture ("Enter Our World" or "Dance Together")
  useEffect(() => {
    if (autoPlaySignal > 0 && !isPlaying) {
      void startActiveTrack();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlaySignal]);

  const togglePlay = async () => {
    if (isPlaying) {
      cancelFade();
      if (mainAudioRef.current && !isDancing) {
        savedMainTimeRef.current = mainAudioRef.current.currentTime;
      }
      mainAudioRef.current?.pause();
      danceAudioRef.current?.pause();
      setIsPlaying(false);
    } else {
      await startActiveTrack();
    }
  };

  const trackMissing = activeScene === 'dance' ? missingDance : missingMain;
  const trackLabel =
    activeScene === 'dance'
      ? missingDance
        ? 'Add dance-song.mp4'
        : 'Snowman • Dance'
      : missingMain
      ? 'Add main-song.mp3'
      : 'Banjaree';

  return (
    <div className="relative">
      {/* Main Romantic Song: Banjaree (starts from 0:08, skipping first 8 seconds) */}
      <audio
        ref={mainAudioRef}
        src="/music/main-song.mp3"
        preload="metadata"
        onLoadedMetadata={() => {
          if (mainAudioRef.current && mainAudioRef.current.currentTime < MAIN_SONG_START_SECONDS) {
            mainAudioRef.current.currentTime = MAIN_SONG_START_SECONDS;
          }
        }}
        onTimeUpdate={handleMainTimeUpdate}
        onError={() => setMissingMain(true)}
        onEnded={() => {
          if (mainAudioRef.current) {
            mainAudioRef.current.currentTime = MAIN_SONG_START_SECONDS;
            if (isPlaying && !isDancing) void mainAudioRef.current.play().catch(() => {});
          }
        }}
      />

      {/* Couple Dance Song: Heeriye — Jasleen Royal ft. Arijit Singh */}
      <audio
        ref={danceAudioRef}
        src="/music/dance-song.mp4"
        loop
        preload="metadata"
        onError={() => setMissingDance(true)}
      />

      <div className="flex items-center gap-2 glass-pill rounded-full px-3 py-2 text-xs text-rose-100">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause music' : 'Play music'}
          className="w-7 h-7 rounded-full bg-gradient-to-br from-[#ff4275] to-[#ff8fab] flex items-center justify-center text-white shadow-md hover:scale-105 transition shrink-0"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
        </button>

        {/* Animated equalizer bars */}
        <div className="flex items-end gap-[2px] h-3.5 px-0.5" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={`w-[2.5px] rounded-full transition-all ${
                activeScene === 'dance' ? 'bg-warmGold' : 'bg-roseGlow'
              } ${isPlaying ? 'animate-pulse' : 'opacity-45'}`}
              style={{
                height: isPlaying ? `${6 + (i + 1) * 3}px` : '4px',
                animationDelay: `${i * 0.2}s`,
              }}
            />
          ))}
        </div>

        <span className="hidden sm:inline max-w-[135px] truncate text-[11px] font-medium text-blush">
          {trackLabel}
        </span>

        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? 'Unmute' : 'Mute'}
          className="p-1 text-blush/80 hover:text-white transition"
        >
          {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
        </button>

        <button
          type="button"
          onClick={() => setShowControls((s) => !s)}
          aria-label="Music mixer"
          title="Separate volume controls"
          className={`p-1 rounded-full transition ${
            showControls ? 'text-warmGold bg-white/10' : 'text-blush/80 hover:text-white'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Separate Volume Controls Popover */}
      {showControls && (
        <div className="absolute right-0 mt-2 w-64 glass-card rounded-2xl p-4 space-y-3.5 text-left z-50">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-warmGold font-semibold">
            <span className="flex items-center gap-1.5">
              <Disc3 className={`w-3.5 h-3.5 ${isPlaying ? 'animate-spin' : ''}`} />
              Music Scenes
            </span>
            {trackMissing && <span className="text-roseGlow text-[9px]">File missing</span>}
          </div>

          {/* Main Song Control */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className={`font-medium ${activeScene === 'main' ? 'text-white' : 'text-rose-100/65'}`}>
                1. Banjaree (from 0:08)
              </span>
              <span className="text-rose-100/60">{Math.round(mainVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : mainVolume}
              onChange={(e) => {
                setMuted(false);
                setMainVolume(parseFloat(e.target.value));
              }}
              className="w-full accent-[#ff6b9d] cursor-pointer h-1.5"
            />
            {missingMain && (
              <p className="text-[10px] text-amber-200/85 flex items-center gap-1">
                <Music className="w-3 h-3" /> Place at <code>public/music/main-song.mp3</code>
              </p>
            )}
          </div>

          {/* Dance Song Control */}
          <div className="space-y-1.5 pt-2 border-t border-white/10">
            <div className="flex items-center justify-between text-[11px]">
              <span className={`font-medium ${activeScene === 'dance' ? 'text-warmGold' : 'text-rose-100/65'}`}>
                2. Snowman – Sia (Dance Stage)
              </span>
              <span className="text-rose-100/60">{Math.round(danceVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : danceVolume}
              onChange={(e) => {
                setMuted(false);
                setDanceVolume(parseFloat(e.target.value));
              }}
              className="w-full accent-[#ffd384] cursor-pointer h-1.5"
            />
            {missingDance && (
              <p className="text-[10px] text-amber-200/85 flex items-center gap-1">
                <Music className="w-3 h-3" /> Place at <code>public/music/dance-song.mp3</code>
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
