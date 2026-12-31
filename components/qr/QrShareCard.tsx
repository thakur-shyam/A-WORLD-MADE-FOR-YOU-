'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import { ArrowLeft, Check, Copy, Download, Heart, AlertTriangle } from 'lucide-react';

export function QrShareCard() {
  const [url, setUrl] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setUrl(window.location.origin);
    }
  }, []);

  useEffect(() => {
    if (!url.trim()) return;
    let active = true;
    QRCode.toDataURL(url.trim(), {
      width: 640,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#2c1330',
        light: '#fff8fb',
      },
    })
      .then((data) => {
        if (active) setQrDataUrl(data);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [url]);

  const isLocalhost =
    url.includes('localhost') || url.includes('127.0.0.1') || url.startsWith('http://192.168.');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url.trim());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback
    }
  };

  const handleDownloadPng = async () => {
    if (!qrDataUrl) return;
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1180;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Romantic midnight gradient card background
    const grad = ctx.createLinearGradient(0, 0, 900, 1180);
    grad.addColorStop(0, '#0a0e24');
    grad.addColorStop(0.55, '#25173d');
    grad.addColorStop(1, '#592348');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 900, 1180);

    // Subtle border
    ctx.strokeStyle = 'rgba(255, 211, 132, 0.55)';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, 828, 1108);

    // Heading
    ctx.fillStyle = '#ffd6e6';
    ctx.font = '600 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✨ HAPPY NEW YEAR 2027 ✨', 450, 120);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic 58px Georgia, serif';
    ctx.fillText('Shyam ❤ Aachal', 450, 195);

    // White rounded frame behind QR
    ctx.fillStyle = '#fff8fb';
    ctx.beginPath();
    ctx.roundRect(150, 260, 600, 600, 32);
    ctx.fill();

    // Draw QR code image
    const img = new Image();
    img.src = qrDataUrl;
    await new Promise((resolve) => {
      img.onload = resolve;
    });
    ctx.drawImage(img, 180, 290, 540, 540);

    // Footer text
    ctx.fillStyle = '#ffe6ef';
    ctx.font = '32px Georgia, serif';
    ctx.fillText('Scan with your phone camera', 450, 955);

    ctx.fillStyle = '#ffd384';
    ctx.font = '22px Arial, sans-serif';
    ctx.fillText('Made with all my heart, just for you.', 450, 1005);

    const truncated = url.length > 52 ? `${url.slice(0, 49)}...` : url;
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = '18px monospace';
    ctx.fillText(truncated, 450, 1085);

    const link = document.createElement('a');
    link.download = 'Shyam-Aachal-Our-Little-World-QR.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <main className="min-h-dvh w-full bg-gradient-to-b from-[#070b1a] via-[#171538] to-[#2e1a3f] px-4 py-8 flex flex-col items-center justify-center">
      <div className="w-full max-w-lg space-y-5">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-blush hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Our 3D World</span>
        </Link>

        <div className="glass-card rounded-3xl p-6 sm:p-8 text-center space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-roseGlow/20 border border-roseGlow/40 text-xs text-warmGold uppercase tracking-[0.2em]">
              <Heart className="w-3.5 h-3.5 fill-roseGlow text-roseGlow" />
              <span>Share via WhatsApp</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-white">
              Shyam ❤️ Aachal
            </h1>
            <p className="text-sm text-rose-100/80">
              Scan this real QR code with any mobile camera to enter Our Little World.
            </p>
          </div>

          {/* Localhost warning */}
          {isLocalhost && (
            <div className="rounded-xl bg-amber-500/15 border border-amber-400/40 p-3 flex items-start gap-2.5 text-left text-xs text-amber-100">
              <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <p>
                This QR currently points to a local address. Deploy to Vercel first, then open{' '}
                <code className="text-warmGold">/qr</code> on your live URL (or paste it below)
                before sending to Aachal!
              </p>
            </div>
          )}

          {/* Real Scannable QR Display */}
          <div className="mx-auto w-64 h-64 sm:w-72 sm:h-72 rounded-3xl bg-[#fff8fb] p-4 shadow-[0_18px_50px_rgba(0,0,0,0.5)] border-2 border-warmGold/50 flex items-center justify-center">
            {qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrDataUrl}
                alt="QR code to open A World Made For You"
                className="w-full h-full object-contain rounded-xl"
              />
            ) : (
              <p className="text-xs text-[#6e3c53]">Enter a valid URL below...</p>
            )}
          </div>

          {/* Editable URL input */}
          <div className="text-left space-y-1.5">
            <label htmlFor="qr-url" className="text-xs text-rose-100/75 font-medium">
              Website URL encoded in QR code:
            </label>
            <input
              id="qr-url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://your-world.vercel.app"
              className="w-full px-4 py-2.5 rounded-xl bg-[#0c1028]/90 border border-roseGlow/35 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-roseGlow"
            />
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={!qrDataUrl}
              className="flex-1 px-5 py-3 rounded-full bg-gradient-to-r from-[#ff4275] to-[#ff7aa8] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg hover:scale-[1.02] transition disabled:opacity-45"
            >
              <Download className="w-4 h-4" />
              <span>Download QR Card PNG</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 px-5 py-3 rounded-full glass-pill text-blush font-semibold text-sm flex items-center justify-center gap-2 hover:text-white hover:border-roseGlow/60 transition"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span className="text-emerald-200">Link Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Website Link</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
