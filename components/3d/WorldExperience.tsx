'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  Heart,
  MailOpen,
  Music,
  QrCode,
  Sparkles,
} from 'lucide-react';
import { RomanticScene } from './RomanticScene';
import { TouchJoystick } from './TouchJoystick';
import { LoveLetterModal } from '@/components/letter/LoveLetterModal';
import { PhotoGalleryModal } from '@/components/gallery/PhotoGalleryModal';
import { MusicPlayer } from '@/components/music/MusicPlayer';
import { FinalSurpriseModal } from '@/components/world/FinalSurpriseModal';
import { WishModal } from '@/components/world/WishModal';
import { LocationId, WORLD_LOCATIONS, WorldLocation } from '@/lib/worldConfig';

export function WorldExperience() {
  const [loading, setLoading] = useState(true);
  const [entered, setEntered] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const [isLowEnd, setIsLowEnd] = useState(false);

  const joystickRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [targetLocation, setTargetLocation] = useState<LocationId | null>(null);
  const [nearLocation, setNearLocation] = useState<WorldLocation | null>(null);

  const [letterOpen, setLetterOpen] = useState(false);
  const [wishOpen, setWishOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<number | null>(null);
  const [finalOpen, setFinalOpen] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [isDancing, setIsDancing] = useState(false);
  const [isRidingWheel, setIsRidingWheel] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [autoPlaySignal, setAutoPlaySignal] = useState(0);

  // Detect WebGL & lower-end mobile devices once on mount
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) setWebglSupported(false);
    } catch {
      setWebglSupported(false);
    }
    const mobile = window.innerWidth < 768;
    const lowMem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    setIsLowEnd(mobile || (typeof lowMem === 'number' && lowMem <= 4));

    const timer = window.setTimeout(() => setLoading(false), 1200);
    return () => window.clearTimeout(timer);
  }, []);

  // Auto-advance guided story journey: each completed event walks seamlessly to the next!
  const advanceAfterEvent = (completed: LocationId) => {
    const order: LocationId[] = [
      'entrance',
      'courtyard',
      'love-house',
      'gallery',
      'stage',
      'park',
      'overlook',
    ];
    const idx = order.indexOf(completed);
    if (idx >= 0 && idx < order.length - 1) {
      setTargetLocation(order[idx + 1]);
    }
  };

  const handleInteract = (loc: WorldLocation | null) => {
    if (!loc) return;
    if (loc.id === 'entrance') {
      setIsDancing(false);
      setIsRidingWheel(false);
      advanceAfterEvent('entrance');
    } else if (loc.id === 'love-house') {
      setLetterOpen(true);
    } else if (loc.id === 'gallery') {
      setSelectedPhoto(null);
      setGalleryOpen(true);
    } else if (loc.id === 'stage') {
      if (isDancing) {
        setIsDancing(false);
        advanceAfterEvent('stage');
      } else {
        setIsRidingWheel(false);
        setIsDancing(true);
        setAutoPlaySignal((s) => s + 1);
      }
    } else if (loc.id === 'overlook') {
      setFinalOpen(true);
    } else if (loc.id === 'park') {
      if (isRidingWheel) {
        setIsRidingWheel(false);
        advanceAfterEvent('park');
      } else {
        setIsDancing(false);
        setIsRidingWheel(true);
      }
    } else if (loc.id === 'courtyard') {
      setWishOpen(true);
    }
  };

  // Keyboard [E] quick interact shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyE' && entered && !letterOpen && !wishOpen && !galleryOpen && !finalOpen && nearLocation) {
        handleInteract(nearLocation);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entered, letterOpen, wishOpen, galleryOpen, finalOpen, nearLocation]);

  const handleEnterWorld = () => {
    setEntered(true);
    setAutoPlaySignal((s) => s + 1);
  };

  const handleAcceptFinale = () => {
    setCelebrating(true);
    setAutoPlaySignal((s) => s + 1);
  };

  const openGalleryAt = (idx?: number) => {
    setSelectedPhoto(typeof idx === 'number' ? idx : null);
    setGalleryOpen(true);
  };

  const paused = !entered || letterOpen || wishOpen || galleryOpen || (finalOpen && !celebrating);

  return (
    <div className="relative w-full h-dvh overflow-hidden bg-[#070b1a]">
      {/* 3D Romantic World Canvas (or graceful WebGL fallback) */}
      {webglSupported ? (
        <RomanticScene
          joystickRef={joystickRef}
          targetLocation={targetLocation}
          onTargetArrived={() => setTargetLocation(null)}
          onNearLocationChange={setNearLocation}
          nearLocationId={nearLocation?.id ?? null}
          onOpenLetter={() => setLetterOpen(true)}
          onOpenGallery={openGalleryAt}
          isDancing={isDancing}
          isRidingWheel={isRidingWheel}
          isMusicPlaying={isMusicPlaying}
          celebrating={celebrating}
          isLowEnd={isLowEnd}
          paused={paused}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-[#090d20] via-[#1b163a] to-[#301c42]">
          <Heart className="w-16 h-16 text-roseGlow fill-roseGlow animate-glow-heart mb-4" />
          <h1 className="font-serif text-3xl text-white">Welcome to Our Little World ❤️</h1>
          <p className="text-rose-100/80 max-w-md mt-2">
            Your browser doesn&apos;t support WebGL 3D right now, but every special surprise from
            Shyam is still right here for you!
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-6">
            <button
              type="button"
              onClick={() => setLetterOpen(true)}
              className="px-5 py-2.5 rounded-full bg-roseGlow text-white font-medium"
            >
              Open Love Letter 💌
            </button>
            <button
              type="button"
              onClick={() => openGalleryAt()}
              className="px-5 py-2.5 rounded-full glass-pill text-blush font-medium"
            >
              Photo Memories 📸
            </button>
            <button
              type="button"
              onClick={() => setFinalOpen(true)}
              className="px-5 py-2.5 rounded-full glass-pill text-warmGold font-medium"
            >
              Final Surprise ✨
            </button>
          </div>
        </div>
      )}

      {/* Loading Screen */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="fixed inset-0 z-[70] bg-gradient-to-b from-[#060918] via-[#141736] to-[#26163a] flex flex-col items-center justify-center gap-5 px-6 text-center"
          >
            <Heart className="w-14 h-14 text-[#ff5d8f] fill-[#ff5d8f] animate-glow-heart" />
            <div className="space-y-1.5">
              <h1 className="font-serif text-2xl sm:text-3xl text-white">
                Preparing Our Little World
              </h1>
              <p className="text-sm text-rose-100/70">
                Crafted with love by Shyam, especially for Aachal...
              </p>
            </div>
            <div className="w-48 h-1 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                className="w-1/2 h-full bg-gradient-to-r from-[#ff4275] via-[#ffd384] to-[#ff8fab]"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Welcome Entrance Overlay */}
      <AnimatePresence>
        {!loading && !entered && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="fixed inset-0 z-40 flex flex-col items-center justify-end pb-14 sm:pb-20 px-5 text-center bg-gradient-to-t from-[#070a1c]/88 via-[#0b0e26]/30 to-transparent pointer-events-auto"
          >
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="max-w-xl space-y-4"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-pill text-xs text-warmGold uppercase tracking-[0.2em]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Happy New Year 2027 • Shyam ❤️ Aachal</span>
              </div>
              <h1 className="font-serif text-4xl sm:text-5xl text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.65)]">
                Welcome to Our Little World ❤️
              </h1>
              <p className="text-sm sm:text-base text-rose-100/90 drop-shadow">
                Created with love by Shyam, especially for Aachal.
              </p>
              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.96 }}
                onClick={handleEnterWorld}
                className="mt-2 px-9 py-4 rounded-full bg-gradient-to-r from-[#ff4275] via-[#ff6b9d] to-[#ff8fab] text-white font-semibold text-base shadow-[0_12px_38px_rgba(255,66,117,0.6)] hover:shadow-[0_16px_46px_rgba(255,66,117,0.8)] transition"
              >
                Enter Our World ❤️
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top HUD Bar */}
      {entered && (
        <header className="fixed top-3 left-3 right-3 z-30 flex items-center justify-between gap-2 pointer-events-none">
          <div className="pointer-events-auto glass-pill rounded-full px-4 py-2 flex items-center gap-2">
            <Heart className="w-4 h-4 text-[#ff5d8f] fill-[#ff5d8f]" />
            <span className="font-serif text-sm text-white">Shyam &amp; Aachal</span>
            <span className="text-[11px] font-semibold text-warmGold pl-1 border-l border-white/15">
              2027 ✨
            </span>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <MusicPlayer
              autoPlaySignal={autoPlaySignal}
              isDancing={isDancing}
              onPlayingChange={setIsMusicPlaying}
            />
            <Link
              href="/qr"
              aria-label="QR Code Share Page"
              className="glass-pill rounded-full p-2 sm:px-3 sm:py-2 flex items-center gap-1.5 text-xs text-blush hover:text-white hover:border-roseGlow/60 transition"
            >
              <QrCode className="w-4 h-4" />
              <span className="hidden md:inline">QR Card</span>
            </Link>
          </div>
        </header>
      )}

      {/* Contextual Floating Interaction Prompt */}
      <AnimatePresence>
        {entered && nearLocation && !letterOpen && !wishOpen && !galleryOpen && !finalOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-28 sm:bottom-24 left-1/2 -translate-x-1/2 z-30"
          >
            <button
              type="button"
              onClick={() => handleInteract(nearLocation)}
              className="glass-card px-5 py-3 rounded-full flex items-center gap-3 text-left border-roseGlow/55 hover:scale-105 transition shadow-[0_12px_32px_rgba(255,66,117,0.35)]"
            >
              <span className="text-xl">{nearLocation.emoji}</span>
              <div>
                <p className="text-sm font-semibold text-white leading-tight">
                  {nearLocation.id === 'stage' && isDancing
                    ? 'Stop Dancing'
                    : nearLocation.id === 'park' && isRidingWheel
                    ? 'Get Off Ferris Wheel'
                    : nearLocation.promptLabel}
                </p>
                <p className="text-[11px] text-rose-100/70">
                  Tap or press <span className="text-warmGold font-semibold">E</span>
                </p>
              </div>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Touch Joystick */}
      {entered && (
        <div className="fixed bottom-24 left-4 z-30 md:hidden">
          <TouchJoystick joystickRef={joystickRef} />
        </div>
      )}

      {/* Quick Action Buttons (Right side on mobile & desktop) */}
      {entered && (
        <div className="fixed bottom-24 right-4 z-30 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setLetterOpen(true)}
            title="Open Love Letter"
            className="glass-pill p-2.5 rounded-full text-blush hover:text-white hover:border-roseGlow/60 transition"
          >
            <MailOpen className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => openGalleryAt()}
            title="Open Photo Memories"
            className="glass-pill p-2.5 rounded-full text-blush hover:text-white hover:border-roseGlow/60 transition"
          >
            <Camera className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsDancing((d) => !d);
              setTargetLocation('stage');
            }}
            title="Dance on Stage"
            className={`glass-pill p-2.5 rounded-full transition ${
              isDancing ? 'text-white bg-roseGlow/45 border-roseGlow' : 'text-blush hover:text-white'
            }`}
          >
            <Music className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Bottom Location Quick-Travel Bar */}
      {entered && (
        <nav
          aria-label="World locations"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 max-w-[96vw] overflow-x-auto no-scrollbar"
        >
          <div className="glass-pill rounded-full p-1.5 flex items-center gap-1 whitespace-nowrap">
            {WORLD_LOCATIONS.map((loc) => {
              const active = nearLocation?.id === loc.id || targetLocation === loc.id;
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => {
                    setCelebrating(false);
                    setIsDancing(false);
                    setIsRidingWheel(false);
                    setTargetLocation(loc.id);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition flex items-center gap-1.5 ${
                    active
                      ? 'bg-gradient-to-r from-[#ff4275] to-[#ff7aa8] text-white shadow-md'
                      : 'text-rose-100/80 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span>{loc.emoji}</span>
                  <span>{loc.shortName}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Modals (auto-advance smoothly to the next romantic event on close!) */}
      <LoveLetterModal
        open={letterOpen}
        onClose={() => {
          setLetterOpen(false);
          advanceAfterEvent('love-house');
        }}
      />
      <WishModal
        open={wishOpen}
        onClose={() => {
          setWishOpen(false);
          advanceAfterEvent('courtyard');
        }}
      />
      <PhotoGalleryModal
        open={galleryOpen}
        selectedIndex={selectedPhoto}
        onSelect={setSelectedPhoto}
        onClose={() => {
          setGalleryOpen(false);
          advanceAfterEvent('gallery');
        }}
      />
      <FinalSurpriseModal
        open={finalOpen}
        accepted={celebrating}
        onAccept={handleAcceptFinale}
        onClose={() => setFinalOpen(false)}
      />
    </div>
  );
}
