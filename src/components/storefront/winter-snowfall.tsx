"use client";

import { useEffect, useRef } from "react";

/**
 * A winter snowfall that is driven by requestAnimationFrame, not by a CSS
 * keyframe: every flake is a small particle that drifts down with a
 * sideways sway. This guarantees the snow falls on every browser,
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
      near: boolean; // near-field flake: bigger, brighter, faster
    };

    const flakes: Flake[] = Array.from({ length: 96 }, () => {
      // Roughly a third of the flakes are near-field: big, bright, fast.
      const near = Math.random() < 0.35;
      const r = near ? 3.2 + Math.random() * 3.6 : 1.4 + Math.random() * 2.2;
      return {
        x: Math.random(),
        y: Math.random() * 1.1 - 0.05,
        r,
        speed: near ? 65 + Math.random() * 95 : 34 + Math.random() * 60,
        sway: 18 + Math.random() * 34,
        swaySpeed: 0.4 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        opacity: near ? 0.75 + Math.random() * 0.25 : 0.5 + Math.random() * 0.35,
        near,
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

        if (f.near) {
          // Soft halo around near-field flakes keeps them readable against
          // the deep teal paper.
          ctx.beginPath();
          ctx.arc(px, py, radius * 2.4, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 241, 207, ${0.16 * f.opacity})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fillStyle = f.near
          ? `rgba(255, 248, 232, ${f.opacity})`
          : `rgba(200, 230, 232, ${f.opacity})`;
        ctx.fill();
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
