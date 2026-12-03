"use client";

import { useEffect, useState } from "react";

/** Sakura petals and paper confetti falling over the screen for a moment (scenario complete). Mount with a new key to replay. */
const COLORS = ["#f7a8c4", "#ffd166", "#8ecae6", "#b5e48c", "#cdb4db", "#ff8fab"];
const COUNT = 46;
const DURATION_MS = 3200;

type Piece = { left: number; delay: number; dur: number; drift: number; spin: number; size: number; petal: boolean; color: string };

function makePieces(): Piece[] {
  return Array.from({ length: COUNT }, (_, i) => ({
    left: Math.random() * 100,
    delay: Math.random() * 0.6,
    dur: 2 + Math.random() * 1.1,
    drift: (Math.random() - 0.5) * 160,
    spin: (Math.random() - 0.5) * 900,
    size: 7 + Math.random() * 7,
    petal: i % 3 === 0,
    color: COLORS[i % COLORS.length],
  }));
}

export default function Confetti() {
  const [pieces] = useState(makePieces);
  const [visible, setVisible] = useState(() => typeof window === "undefined" || !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const tm = setTimeout(() => setVisible(false), DURATION_MS + 800);
    return () => clearTimeout(tm);
  }, []);
  if (!visible) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece absolute -top-6"
          style={
            {
              left: `${p.left}%`,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.dur}s`,
              "--drift": `${p.drift}px`,
              "--spin": `${p.spin}deg`,
              fontSize: p.petal ? `${p.size + 6}px` : undefined,
              width: p.petal ? undefined : `${p.size}px`,
              height: p.petal ? undefined : `${p.size * 0.45}px`,
              background: p.petal ? undefined : p.color,
              borderRadius: p.petal ? undefined : "2px",
            } as React.CSSProperties
          }
        >
          {p.petal ? "🌸" : null}
        </span>
      ))}
    </div>
  );
}
