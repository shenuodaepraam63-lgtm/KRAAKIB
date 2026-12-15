"use client";

import { useEffect, useState } from "react";
import { Particles, ParticlesProvider } from "@tsparticles/react";
import { loadSnowPreset } from "@tsparticles/preset-snow";
import type { Engine, ISourceOptions } from "@tsparticles/engine";

/** Stable registrar: the provider requires a stable init across the app. */
const initSnow = async (engine: Engine) => {
  await loadSnowPreset(engine);
};

/**
 * Density, speed and opacity are tuned here — desktop gets a fuller,
 * faster snowfall; phones get a lighter one to protect the frame rate.
 */
function buildOptions(mobile: boolean): ISourceOptions {
  return {
    preset: "snow",
    fpsLimit: 60,
    detectRetina: true,
    smooth: true,
    particles: {
      number: { value: mobile ? 42 : 110 },
      move: {
        direction: "bottom",
        // Small and large flakes both fall, speed varies a little.
        speed: { min: 0.8, max: 2.6 },
      },
      opacity: { value: { min: 0.35, max: 0.95 } },
      // Small/medium/large flakes keep the snowfall textured.
      size: { value: { min: 1, max: 4.6 } },
      wobble: {
        distance: 30,
        enable: true,
        speed: { min: 2, max: 5 },
      },
    },
  };
}

export function WinterSnowfall() {
  const [options, setOptions] = useState<ISourceOptions | null>(null);

  useEffect(() => {
    // Respect the visitor's motion preference: no snowfall at all.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setOptions(buildOptions(window.matchMedia("(max-width: 768px)").matches));
  }, []);

  if (!options) return null;

  return (
    <div className="winter-snowfall" aria-hidden="true" role="presentation">
      <ParticlesProvider init={initSnow}>
        <Particles id="snowfall" className="winter-snowfall-layer" options={options} />
      </ParticlesProvider>
    </div>
  );
}
