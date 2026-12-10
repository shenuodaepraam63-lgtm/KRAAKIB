import type { CSSProperties, ReactNode } from "react";

/**
 * Entrance wrapper.
 *
 * Deliberately NOT a client component and NOT driven by JS: the markup ships
 * fully opaque and the CSS owns the animation. A blocked script, a slow phone
 * or a JS error can no longer leave the storefront blank — this exact failure
 * is what made the hero render empty on mobile.
 */
export function Reveal({
  children,
  delay = 0,
  className,
  y,
  immediate = false,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  /** Kept for API compatibility; the CSS keyframe owns the distance. */
  y?: number;
  /** Above-the-fold blocks: play on load instead of on scroll. */
  immediate?: boolean;
}) {
  const style = { "--d": `${delay}s` } as CSSProperties;
  return (
    <div
      className={[immediate ? "reveal-now" : "reveal", className]
        .filter(Boolean)
        .join(" ")}
      style={style}
    >
      {children}
    </div>
  );
}

/** Masked line that rises into place — used for editorial headlines. */
export function RevealLine({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <span className={["reveal-line", className].filter(Boolean).join(" ")}>
      <span style={{ "--d": `${delay}s` } as CSSProperties}>{children}</span>
    </span>
  );
}

/** Image wrapper that unveils with a clip-path wipe. */
export function RevealMedia({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div
      className={["reveal-media", className].filter(Boolean).join(" ")}
      style={{ "--d": `${delay}s` } as CSSProperties}
    >
      {children}
    </div>
  );
}
