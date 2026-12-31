'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Sparkles, X } from 'lucide-react';

interface WishModalProps {
  open: boolean;
  onClose: () => void;
}

const PRESET_WISHES = [
  'Hamesha saath rehna & khush rehna ❤️',
  '2027 mein dher saari memories banana ✨',
  'Shyam ke saath ek dream trip 🌙',
  'Kabhi door na hona, sirf smiles 💫',
];

export function WishModal({ open, onClose }: WishModalProps) {
  const [wishText, setWishText] = useState('');
  const [savedWishes, setSavedWishes] = useState<string[]>([]);
  const [justWished, setJustWished] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('shyam-aachal-wishes');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedWishes(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleSubmitWish = (text?: string) => {
    const finalWish = (text ?? wishText).trim();
    if (!finalWish) return;
    const next = [finalWish, ...savedWishes].slice(0, 6);
    setSavedWishes(next);
    setWishText('');
    setJustWished(true);
    try {
      localStorage.setItem('shyam-aachal-wishes', JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    window.setTimeout(() => setJustWished(false), 3200);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070a1b]/75 backdrop-blur-md"
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 18 }}
            transition={{ type: 'spring', stiffness: 250, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-card relative w-full max-w-md rounded-3xl p-6 sm:p-7 text-center space-y-5"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close wish modal"
              className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/15 text-blush transition"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center gap-2">
              <motion.div
                animate={{ rotate: justWished ? [0, 15, -15, 0] : 0, scale: justWished ? [1, 1.25, 1] : [1, 1.08, 1] }}
                transition={{ duration: justWished ? 0.6 : 2.4, repeat: justWished ? 0 : Infinity }}
                className="w-14 h-14 rounded-full bg-gradient-to-br from-[#ffd384]/30 to-[#ff6b9d]/30 border border-warmGold/60 flex items-center justify-center shadow-[0_0_28px_rgba(255,211,132,0.45)]"
              >
                <Sparkles className="w-7 h-7 text-warmGold" />
              </motion.div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-warmGold font-semibold">
                Wishing Fountain • 2027
              </p>
              <h2 className="font-serif text-3xl text-white">Make a Wish, Aachal ✨</h2>
              <p className="text-xs sm:text-sm text-rose-100/80">
                Close your eyes, write a wish for us, and toss a glowing coin into our fountain.
              </p>
            </div>

            {justWished ? (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="rounded-2xl bg-gradient-to-br from-roseGlow/25 to-warmGold/15 border border-warmGold/45 p-5 space-y-2"
              >
                <Heart className="w-8 h-8 text-[#ff5d8f] fill-[#ff5d8f] mx-auto animate-bounce" />
                <p className="font-serif text-xl text-white">Wish Sent to the Stars! ✨</p>
                <p className="text-xs text-rose-100/85">
                  Shyam prays every single dream of yours comes true in 2027, Aachal. ❤️
                </p>
              </motion.div>
            ) : (
              <div className="space-y-3">
                <input
                  type="text"
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSubmitWish();
                  }}
                  placeholder="Write your secret wish for 2027..."
                  className="w-full px-4 py-3 rounded-2xl bg-[#0c1028]/85 border border-warmGold/35 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-warmGold"
                />

                <div className="flex flex-wrap justify-center gap-1.5">
                  {PRESET_WISHES.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleSubmitWish(preset)}
                      className="px-3 py-1 rounded-full bg-white/5 hover:bg-roseGlow/25 border border-white/15 hover:border-roseGlow/45 text-[11px] text-rose-100/90 transition"
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => handleSubmitWish()}
                  disabled={!wishText.trim()}
                  className="w-full px-6 py-3 rounded-full bg-gradient-to-r from-[#ff4275] via-[#ff6b9d] to-[#ffd384] text-white font-semibold text-sm shadow-[0_8px_28px_rgba(255,93,143,0.45)] hover:scale-[1.02] transition disabled:opacity-45"
                >
                  Toss Coin &amp; Make Wish ✨
                </button>
              </div>
            )}

            {savedWishes.length > 0 && (
              <div className="text-left pt-2 border-t border-white/10 space-y-1.5">
                <p className="text-[10px] uppercase tracking-[0.2em] text-warmGold/85">
                  Your Wishes in Our Fountain
                </p>
                <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
                  {savedWishes.map((w, i) => (
                    <p
                      key={i}
                      className="text-xs text-rose-100/85 bg-white/5 rounded-lg px-3 py-1.5 flex items-center gap-2"
                    >
                      <span className="text-warmGold">✦</span>
                      <span className="truncate">{w}</span>
                    </p>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
