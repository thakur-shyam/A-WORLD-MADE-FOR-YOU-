'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Sparkles, X } from 'lucide-react';

interface FinalSurpriseModalProps {
  open: boolean;
  accepted: boolean;
  onAccept: () => void;
  onClose: () => void;
}

export function FinalSurpriseModal({
  open,
  accepted,
  onAccept,
  onClose,
}: FinalSurpriseModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${
            accepted ? 'bg-transparent pointer-events-none' : 'bg-[#07091b]/70 backdrop-blur-sm'
          }`}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 20 }}
            transition={{ type: 'spring', stiffness: 220, damping: 22 }}
            className={`relative pointer-events-auto w-full max-w-lg rounded-3xl p-8 text-center ${
              accepted
                ? 'mt-auto mb-10 bg-[#0d112a]/72 backdrop-blur-md border border-roseGlow/40 shadow-[0_0_50px_rgba(255,66,117,0.3)]'
                : 'glass-card'
            }`}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/15 text-blush transition"
            >
              <X className="w-4 h-4" />
            </button>

            {!accepted ? (
              <div className="space-y-6">
                <div className="flex justify-center">
                  <motion.div
                    animate={{ scale: [1, 1.12, 1] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-16 h-16 rounded-full bg-roseGlow/20 border border-roseGlow/50 flex items-center justify-center shadow-[0_0_32px_rgba(255,66,117,0.5)]"
                  >
                    <Heart className="w-8 h-8 text-[#ff4d7d] fill-[#ff4d7d]" />
                  </motion.div>
                </div>

                <div className="space-y-3">
                  <p className="text-xs uppercase tracking-[0.26em] text-warmGold font-semibold">
                    ✨ Happy New Year 2027 ✨
                  </p>
                  <h2 className="font-serif text-3xl text-blush">
                    Ek last baat, Aachal... ❤️
                  </h2>
                  <p className="text-sm sm:text-base leading-relaxed text-rose-100/85">
                    Chahe kitni bhi dooriyan ho, kitne bhi difficult days aayein, meri ek hi wish
                    hai... tumhari smile kabhi kam na ho.
                  </p>
                  <p className="font-serif italic text-xl text-warmGold pt-2">
                    &ldquo;Will you keep making beautiful memories with me?&rdquo;
                  </p>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={onAccept}
                  className="px-8 py-3.5 rounded-full bg-gradient-to-r from-[#ff4275] via-[#ff6b9d] to-[#ff8fab] text-white font-semibold text-base shadow-[0_10px_35px_rgba(255,66,117,0.55)] transition"
                >
                  Always Yours ❤️
                </motion.button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-center gap-2 text-warmGold text-xs uppercase tracking-[0.26em]">
                  <Sparkles className="w-4 h-4" />
                  <span>Happy New Year 2027 • Forever Special</span>
                  <Sparkles className="w-4 h-4" />
                </div>
                <h2 className="font-serif text-3xl sm:text-4xl text-white tracking-wide">
                  SHYAM ❤️ AACHAL
                </h2>
                <p className="text-sm sm:text-base text-rose-100/85">
                  Every world would be beautiful if I could explore it with you.
                </p>
                <p className="font-hand text-2xl text-blush">
                  Made with all my heart, just for you.
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
