/**
 * Decorated Christmas tree for the Christmas scene — drawn in SVG with the
 * site's dark winter palette (deep teal, gold, warm lights). Lights twinkle
 * via pure CSS; the star pulses gently. No images, no assets.
 */
export function ChristmasTree({ className = "" }: { className?: string }) {
  const lights = [
    { x: 44, y: 72, c: "#f1ce7c", delay: "0s" },
    { x: 74, y: 74, c: "#ff9db1", delay: "0.8s" },
    { x: 58, y: 92, c: "#efb7c7", delay: "1.4s" },
    { x: 36, y: 102, c: "#ffdce4", delay: "0.4s" },
    { x: 84, y: 104, c: "#fff1cf", delay: "1.9s" },
    { x: 58, y: 118, c: "#f1ce7c", delay: "2.3s" },
  ];
  return (
    <svg
      viewBox="0 0 120 150"
      className={className}
      role="presentation"
      aria-hidden="true"
      fill="none"
    >
      {/* snow ground */}
      <ellipse cx="60" cy="145" rx="46" ry="5" fill="#fff1cf" opacity="0.35" />
      {/* trunk */}
      <rect x="53" y="126" width="14" height="18" rx="2" fill="#3a2415" />
      {/* tiers */}
      <polygon
        points="60,58 4,132 116,132"
        fill="#0f3a44"
        stroke="#061d2a"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <polygon
        points="60,30 16,90 104,90"
        fill="#14434e"
        stroke="#061d2a"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <polygon
        points="60,8 29,62 91,62"
        fill="#1a4d58"
        stroke="#061d2a"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* warm twinkle lights */}
      {lights.map((l, i) => (
        <circle
          key={i}
          cx={l.x}
          cy={l.y}
          r="2.6"
          fill={l.c}
          className="christmas-twinkle"
          style={{ animationDelay: l.delay }}
        />
      ))}
      {/* gold star */}
      <polygon
        points="60,1 63.4,9.8 72.9,9.6 65.7,14.9 68.9,23.6 60,19 51.1,23.6 54.3,14.9 47.1,9.6 56.6,9.8"
        fill="#f1ce7c"
        stroke="#ffe9a3"
        strokeWidth="1.2"
        strokeLinejoin="round"
        className="christmas-star"
      />
    </svg>
  );
}
