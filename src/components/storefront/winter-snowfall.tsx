import type { CSSProperties } from "react";

const flakes = Array.from({ length: 42 }, (_, index) => ({
  id: index,
  left: `${(index * 37 + 9) % 100}%`,
  duration: `${12 + ((index * 7) % 15)}s`,
  delay: `${-((index * 13) % 27)}s`,
  size: `${4 + ((index * 3) % 6)}px`,
  drift: `${((index * 11) % 70) - 35}px`,
}));

export function WinterSnowfall() {
  return (
    <div className="winter-snowfall" aria-hidden="true">
      {flakes.map((flake) => (
        <span
          key={flake.id}
          className="winter-snowflake"
          style={
            {
              "--snow-left": flake.left,
              "--snow-duration": flake.duration,
              "--snow-delay": flake.delay,
              "--snow-size": flake.size,
              "--snow-drift": flake.drift,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
