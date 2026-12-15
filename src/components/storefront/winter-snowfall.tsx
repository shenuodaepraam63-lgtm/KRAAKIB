"use client";

import { useEffect, useRef } from "react";

/**
 * A winter snowfall that is driven by requestAnimationFrame, not by a CSS
 * keyframe: every flake is a small spring-mounted particle that drifts down
 * with a sideways sway. This guarantees the snow falls on every browser,
 * independent of animation quirks in the stylesheet.
 */
export function WinterSnowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Respect the visitor's motion preference: no snowfall at all.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const setSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };
    setSize();

    type Flake = {
      x: number; // 0..1 across the viewport
      y: number; // 0..1 down the viewport
      r: number; // radius in CSS px
      speed: number; // downward speed in px/s
      sway: number; // horizontal sway amplitude in px
      swaySpeed: number; // sway angular speed
      phase: number; // sway phase
      opacity: number;
      blur: boolean; // smaller, softer far-field flake
    };

    const flakes: Flake[] = Array.from({ length: 64 }, () => {
      const r = 1.4 + Math.random() * 3.4;
      return {
        x: Math.random(),
        y: Math.random() * 1.1 - 0.05,
        r,
        speed: 28 + r * 16 + Math.random() * 45,
        sway: 12 + Math.random() * 34,
        swaySpeed: 0.35 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.45 + Math.random() * 0.5,
        blur: r < 2.6,
      };
    });

    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.06);
      last = now;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const f of flakes) {
        f.y += (f.speed * dt) / height;
        f.phase += f.swaySpeed * dt;
        if (f.y > 1.05) {
          f.y = -0.05;
          f.x = Math.random();
          f.phase = Math.random() * Math.PI * 2;
        }
        const wobble = Math.sin(f.phase) * (f.sway / Math.max(width, 1));
        const px = (f.x + wobble) * width * dpr;
        const py = f.y * height * dpr;
        const radius = f.r * dpr;

        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fillStyle = f.blur
          ? `rgba(168, 226, 223, ${f.opacity * 0.7})`
          : `rgba(255, 248, 232, ${f.opacity})`;
        ctx.fill();

        if (!f.blur) {
          // A soft glow around the near-field flakes keeps them readable
          // against the deep teal paper.
          ctx.beginPath();
          ctx.arc(px, py, radius * 1.9, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 241, 207, ${0.12 * f.opacity})`;
          ctx.fill();
        }
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onResize = () => setSize();
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="winter-snowfall"
      aria-hidden="true"
      role="presentation"
    />
  );
}
