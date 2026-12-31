'use client';

import { useRef, useState } from 'react';

interface TouchJoystickProps {
  joystickRef: React.MutableRefObject<{ x: number; y: number }>;
}

export function TouchJoystick({ joystickRef }: TouchJoystickProps) {
  const baseRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const maxRadius = 36;

  const updateFromPointer = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnob({ x: dx, y: dy });
    joystickRef.current.x = dx / maxRadius;
    joystickRef.current.y = dy / maxRadius;
  };

  const reset = () => {
    setKnob({ x: 0, y: 0 });
    joystickRef.current.x = 0;
    joystickRef.current.y = 0;
  };

  return (
    <div
      ref={baseRef}
      onPointerDown={(e) => {
        (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
        updateFromPointer(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (e.buttons > 0 || e.pointerType === 'touch') {
          updateFromPointer(e.clientX, e.clientY);
        }
      }}
      onPointerUp={reset}
      onPointerCancel={reset}
      aria-label="Movement joystick"
      className="relative w-24 h-24 rounded-full bg-[#111530]/60 backdrop-blur-md border border-roseGlow/35 shadow-[0_8px_24px_rgba(0,0,0,0.45)] touch-none flex items-center justify-center"
    >
      <div className="w-16 h-16 rounded-full border border-white/10" />
      <div
        className="absolute w-10 h-10 rounded-full bg-gradient-to-br from-[#ff6b9d] to-[#ff4275] shadow-[0_0_16px_rgba(255,66,117,0.6)] border border-white/40"
        style={{
          transform: `translate(${knob.x}px, ${knob.y}px)`,
        }}
      />
    </div>
  );
}
