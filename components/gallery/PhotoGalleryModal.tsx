'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { MEMORY_PHOTOS } from '@/lib/memories';

interface PhotoGalleryModalProps {
  open: boolean;
  selectedIndex: number | null;
  onSelect: (index: number | null) => void;
  onClose: () => void;
}

export function PhotoGalleryModal({
  open,
  selectedIndex,
  onSelect,
  onClose,
}: PhotoGalleryModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedIndex !== null) onSelect(null);
        else onClose();
      } else if (e.key === 'ArrowRight' && selectedIndex !== null) {
        onSelect((selectedIndex + 1) % MEMORY_PHOTOS.length);
      } else if (e.key === 'ArrowLeft' && selectedIndex !== null) {
        onSelect((selectedIndex - 1 + MEMORY_PHOTOS.length) % MEMORY_PHOTOS.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, selectedIndex, onSelect, onClose]);

  const current = selectedIndex !== null ? MEMORY_PHOTOS[selectedIndex] : null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070a19]/85 backdrop-blur-md"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 18 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 18 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-card w-full max-w-5xl max-h-[90vh] rounded-3xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-roseGlow/20 border border-roseGlow/40 flex items-center justify-center">
                  <Camera className="w-4 h-4 text-blush" />
                </div>
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl text-white">
                    Our Little World 📸
                  </h2>
                  <p className="text-xs text-rose-100/65">
                    Shyam &amp; Aachal&apos;s favourite moments • Tap any frame to view closely
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close gallery"
                className="p-2 rounded-full bg-white/5 hover:bg-white/15 text-blush transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body: Grid or Enlarged Lightbox */}
            <div className="p-5 sm:p-6 overflow-y-auto flex-1">
              {current && selectedIndex !== null ? (
                <div className="flex flex-col items-center gap-4">
                  <div className="relative w-full max-w-3xl aspect-[4/3] rounded-2xl overflow-hidden border border-warmGold/35 bg-[#12142b] shadow-2xl flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={current.src}
                      alt={current.title}
                      className="max-w-full max-h-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onSelect((selectedIndex - 1 + MEMORY_PHOTOS.length) % MEMORY_PHOTOS.length)
                      }
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/55 hover:bg-roseGlow/60 text-white backdrop-blur transition"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelect((selectedIndex + 1) % MEMORY_PHOTOS.length)}
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/55 hover:bg-roseGlow/60 text-white backdrop-blur transition"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="text-center max-w-lg space-y-1">
                    <p className="text-xs uppercase tracking-[0.22em] text-warmGold">
                      {current.dateLabel}
                    </p>
                    <h3 className="font-serif text-2xl text-white">{current.title}</h3>
                    <p className="text-sm text-rose-100/80">{current.caption}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelect(null)}
                    className="px-5 py-2 rounded-full border border-roseGlow/40 text-blush text-sm hover:bg-roseGlow/15 transition"
                  >
                    Back to All Frames
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {MEMORY_PHOTOS.map((photo, idx) => (
                    <motion.button
                      key={photo.id}
                      type="button"
                      whileHover={{ y: -4, scale: 1.015 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => onSelect(idx)}
                      className="group text-left rounded-2xl overflow-hidden bg-[#181c3e]/80 border border-warmGold/25 hover:border-roseGlow/60 shadow-xl transition"
                    >
                      <div className="aspect-[4/3] overflow-hidden bg-[#101228]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo.src}
                          alt={photo.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                      </div>
                      <div className="p-3.5">
                        <p className="text-[10px] uppercase tracking-[0.2em] text-warmGold/90">
                          {photo.dateLabel}
                        </p>
                        <h3 className="font-serif text-base text-white mt-0.5">{photo.title}</h3>
                        <p className="text-xs text-rose-100/70 line-clamp-2 mt-1">
                          {photo.caption}
                        </p>
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
