"use client";

import { useEffect, useState } from "react";
import Snowfall from "react-snowfall";

/**
 * Winter snowfall, rendered entirely by the react-snowfall library.
 * This component only wires the library to the brand palette and the
 * visitor's motion preference — the particles themselves are the library's.
 */
export function WinterSnowfall() {
  const [snowflakeCount, setSnowflakeCount] = useState<number | null>(null);

  useEffect(() => {
    // Respect the visitor's motion preference: no snowfall at all.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Fewer flakes on narrow screens to keep the frame rate smooth.
    setSnowflakeCount(window.matchMedia("(max-width: 768px)").matches ? 44 : 88);
  }, []);

  if (snowflakeCount === null) return null;

  return (
    <Snowfall
      color="#fff1cf"
      snowflakeCount={snowflakeCount}
      radius={[1.2, 4.5]}
      /* Gentle drift: every flake stays under 1 px/frame (≈24–54 px/s), and
         wind is kept below the fall speed so flakes travel downward rather
         than sideways. */
      speed={[0.4, 0.9]}
      wind={[-0.5, 0.5]}
      opacity={[0.4, 0.95]}
      rotationSpeed={[-1, 1]}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 1,
        pointerEvents: "none",
      }}
    />
  );
}
