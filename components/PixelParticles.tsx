"use client";

import { useEffect, useRef } from "react";

const SCALE = 4;            // CSS pixels per "art" pixel; bigger = chunkier
const DENSITY = 1 / 220;    // particles per art pixel²
const SPEED = 40000;        // ms to cross the screen

// PICO-8-style palette, weighted so warm colours dominate
const PALETTE: [string, number][] = [
  ["#ffa300", 5], // orange
  ["#ffec27", 3], // yellow
  ["#ff77a8", 2], // pink
  ["#ff004d", 1], // red
  ["#29adff", 1], // blue spark
];
const ALPHAS = [0.35, 0.6, 1]; // stepped, not smooth, to stay 8-bit

// Hard-banded sky instead of a smooth gradient
const SKY = `linear-gradient(to bottom,
  #0b0e2a 0 9%,   #0e1433 9% 18%,
  #111a3d 18% 27%, #172248 27% 36%,
  #1d2b53 36% 45%, #2c2955 45% 54%,
  #3b2757 54% 62%, #4c2656 62% 70%,
  #5e2656 70% 78%, #6e2554 78% 85%,
  #7e2553 85% 93%, #9a2a50 93%)`;

type Particle = {
  size: 1 | 2 | 3;
  duration: number;
  amplitude: number; // vh
  offsetY: number;   // vh
  startTime: number;
  color: string;
  alpha: number;
  blinkPhase: number | null; // some particles twinkle
};

function normal(mean: number, dev: number) {
  let u = 0;
  while (!u) u = Math.random();
  return mean + dev * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random());
}

const totalWeight = PALETTE.reduce((sum, [, w]) => sum + w, 0);
function pickColor() {
  let r = Math.random() * totalWeight;
  for (const [color, w] of PALETTE) {
    if ((r -= w) < 0) return color;
  }
  return PALETTE[0][0];
}

function createParticle(now: number): Particle {
  const r = Math.random();
  return {
    size: r < 0.75 ? 1 : r < 0.95 ? 2 : 3,
    duration: Math.max(SPEED * 0.5, normal(SPEED, SPEED * 0.1)),
    amplitude: normal(16, 2),
    offsetY: normal(0, 10),
    startTime: now - Math.random() * SPEED,
    color: pickColor(),
    alpha: ALPHAS[Math.floor(Math.random() * ALPHAS.length)],
    blinkPhase: Math.random() < 0.2 ? Math.random() * 4 : null,
  };
}

export default function PixelParticles({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let particles: Particle[] = [];
    let frame = 0;

    const draw = (time: number) => {
      const { width: w, height: h } = canvas;
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        // 8-bit twinkle: blink off one beat in four
        if (p.blinkPhase !== null && Math.floor(time / 400 + p.blinkPhase) % 4 === 0) continue;

        const progress = ((time - p.startTime) % p.duration) / p.duration;
        const x = Math.round(progress * w);
        const y = Math.round(
          (Math.sin(progress * Math.PI * 2) * p.amplitude + p.offsetY) * (h / 100) + h / 2
        );

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        if (p.size === 3) {
          // little plus-shaped sparkle
          ctx.fillRect(x, y - 1, 1, 3);
          ctx.fillRect(x - 1, y, 3, 1);
        } else {
          ctx.fillRect(x, y, p.size, p.size);
        }
      }
    };

    const loop = (time: number) => {
      draw(time);
      frame = requestAnimationFrame(loop);
    };

    // Low-res backing store; CSS scales it up with crisp pixels
    const resize = () => {
      canvas.width = Math.max(1, Math.ceil(canvas.clientWidth / SCALE));
      canvas.height = Math.max(1, Math.ceil(canvas.clientHeight / SCALE));

      const target = Math.round(canvas.width * canvas.height * DENSITY);
      const now = performance.now();
      while (particles.length < target) particles.push(createParticle(now));
      particles = particles.slice(0, target);

      if (reduceMotion) draw(now); // static starfield, redrawn on resize
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    if (!reduceMotion) frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{ background: SKY, imageRendering: "pixelated" }}
    />
  );
}