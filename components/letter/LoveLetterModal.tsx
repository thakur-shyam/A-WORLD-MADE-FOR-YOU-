'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, X } from 'lucide-react';
import {
  LOVE_LETTER_BUTTON,
  LOVE_LETTER_PARAGRAPHS,
  LOVE_LETTER_SUBTITLE,
  LOVE_LETTER_TITLE,
} from '@/lib/loveLetter';

interface LoveLetterModalProps {
  open: boolean;
  onClose: () => void;
}

export function LoveLetterModal({ open, onClose }: LoveLetterModalProps) {
  const [opened, setOpened] = useState(false);

  const handleClose = () => {
    setOpened(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060917]/80 backdrop-blur-md"
          onClick={handleClose}
        >
          {/* Floating subtle heart particles */}
          <div className="pointer-events-none fixed inset-0 overflow-hidden">
            {[...Array(14)].map((_, i) => (
              <motion.span
                key={i}
                initial={{ y: '105vh', x: `${(i * 7.5 + 4) % 94}vw`, opacity: 0 }}
                animate={{ y: '-10vh', opacity: [0, 0.55, 0] }}
                transition={{
                  duration: 7 + (i % 5) * 1.4,
                  repeat: Infinity,
                  delay: i * 0.45,
                  ease: 'easeOut',
                }}
                className="absolute text-roseGlow/60 text-lg"
              >
                ♥
              </motion.span>
            ))}
          </div>

          <motion.div
            initial={{ scale: 0.9, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 18, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl max-h-[90vh] flex flex-col items-center"
          >
            {/* Close button */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close letter"
              className="absolute -top-3 -right-2 z-20 p-2 rounded-full bg-[#191d3f]/90 border border-roseGlow/35 text-blush hover:text-white hover:bg-roseGlow/30 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <AnimatePresence mode="wait">
              {!opened ? (
                <motion.div
                  key="envelope"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.04, y: -12 }}
                  transition={{ duration: 0.45 }}
                  className="w-full max-w-md glass-card rounded-3xl p-8 text-center flex flex-col items-center gap-6"
                >
                  {/* Animated Wax-Sealed Envelope */}
                  <div className="relative w-64 h-44 rounded-xl bg-gradient-to-b from-[#f8e7d6] to-[#edd2be] shadow-2xl border border-[#dfb89f] flex items-center justify-center overflow-hidden">
                    {/* Envelope top triangular flap */}
                    <motion.div
                      animate={{ rotateX: [0, -14, 0] }}
                      transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                      style={{ transformOrigin: 'top center' }}
                      className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-[#f3dac6] to-[#e4bfa6] shadow-md"
                      aria-hidden="true"
                    >
                      <div
                        className="w-full h-full"
                        style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }}
                      />
                    </motion.div>

                    {/* Side fold highlights */}
                    <div
                      className="absolute inset-0 bg-[#e8c6b0]/40"
                      style={{ clipPath: 'polygon(0 100%, 50% 50%, 100% 100%)' }}
                    />

                    {/* Glowing Wax Heart Seal */}
                    <motion.div
                      animate={{ scale: [1, 1.08, 1] }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                      className="relative z-10 w-14 h-14 rounded-full bg-gradient-to-br from-[#ff4275] to-[#b51748] shadow-[0_0_24px_rgba(255,66,117,0.65)] flex items-center justify-center border-2 border-[#ff9ebb]/60"
                    >
                      <Heart className="w-7 h-7 text-white fill-white" />
                    </motion.div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-[0.24em] text-warmGold font-semibold">
                      ✨ Happy New Year 2027 ✨
                    </p>
                    <h2 className="font-serif text-3xl text-blush tracking-wide">
                      {LOVE_LETTER_TITLE}
                    </h2>
                    <p className="text-sm sm:text-base text-rose-100/80">
                      {LOVE_LETTER_SUBTITLE}
                    </p>
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setOpened(true)}
                    className="px-7 py-3.5 rounded-full bg-gradient-to-r from-[#ff4275] to-[#ff7aa8] text-white font-semibold text-base shadow-[0_8px_28px_rgba(255,66,117,0.5)] hover:shadow-[0_12px_36px_rgba(255,66,117,0.68)] transition"
                  >
                    {LOVE_LETTER_BUTTON}
                  </motion.button>
                </motion.div>
              ) : (
                <motion.div
                  key="letter"
                  initial={{ opacity: 0, y: 28, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 18 }}
                  transition={{ duration: 0.65, ease: 'easeOut' }}
                  className="w-full max-h-[86vh] paper-texture text-[#3b222c] rounded-2xl shadow-[0_30px_80px_rgba(0,0,0,0.65)] border border-[#e3c2ae] overflow-hidden flex flex-col"
                >
                  {/* Decorative top header */}
                  <div className="px-6 py-4 border-b border-[#e3c2ae]/70 flex items-center justify-between bg-[#faeee0]/80">
                    <div className="flex items-center gap-2 text-[#b5375f]">
                      <Heart className="w-4 h-4 fill-[#ff4275] text-[#ff4275]" />
                      <span className="font-serif italic text-sm">
                        A Letter From Shyam to Aachal
                      </span>
                    </div>
                    <span className="text-xs uppercase tracking-[0.2em] text-[#9b6a77]">
                      Forever Yours
                    </span>
                  </div>

                  {/* Readable handwritten letter body */}
                  <div className="letter-scroll overflow-y-auto px-6 sm:px-10 py-7 space-y-4">
                    {LOVE_LETTER_PARAGRAPHS.map((para, idx) => {
                      const isGreeting = idx === 0;
                      const isClosing = idx >= LOVE_LETTER_PARAGRAPHS.length - 2;
                      return (
                        <motion.p
                          key={idx}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.45, delay: Math.min(idx * 0.08, 1.0) }}
                          className={
                            isGreeting
                              ? 'font-hand text-3xl sm:text-4xl text-[#b52754] mb-4'
                              : isClosing
                              ? 'font-hand text-2xl sm:text-3xl text-[#b52754] pt-1'
                              : 'font-serif text-[16px] sm:text-[17.5px] leading-[1.78] text-[#3d252f]'
                          }
                        >
                          {para}
                        </motion.p>
                      );
                    })}
                  </div>

                  <div className="px-6 py-4 border-t border-[#e3c2ae]/70 bg-[#faeee0]/80 flex justify-center">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-6 py-2.5 rounded-full bg-[#c93463] text-white text-sm font-medium hover:bg-[#ad2852] transition shadow-md"
                    >
                      Keep Exploring Our World ❤️
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
