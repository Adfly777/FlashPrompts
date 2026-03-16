import { useEffect, useState } from "react";

interface UniLogoProps {
  size?: number;
  isLoading?: boolean;
}

/**
 * Animated "U" logo made of box fragments.
 * When isLoading=true, the pieces scatter and reassemble in a loop.
 */
export function UniLogo({ size = 28, isLoading = false }: UniLogoProps) {
  const [fragmenting, setFragmenting] = useState(false);

  useEffect(() => {
    if (isLoading) {
      setFragmenting(true);
    } else {
      // Reassemble smoothly before stopping
      const t = setTimeout(() => setFragmenting(false), 300);
      return () => clearTimeout(t);
    }
  }, [isLoading]);

  // The U shape is made of 7 rectangular blocks:
  //  [0]         [1]     ← top left pillar, top right pillar
  //  [2]         [3]     ← mid left, mid right
  //  [4]         [5]     ← lower left, lower right
  //       [6]            ← bottom connector
  const unit = size / 5;
  const blocks = [
    // left pillar
    { x: 0, y: 0, w: unit * 1.3, h: unit * 1.2, fx: -8, fy: -12, fr: -25 },
    { x: 0, y: unit * 1.4, w: unit * 1.3, h: unit * 1.2, fx: -10, fy: 3, fr: 15 },
    { x: 0, y: unit * 2.8, w: unit * 1.3, h: unit * 1.2, fx: -6, fy: 10, fr: -20 },
    // right pillar
    { x: unit * 3.7, y: 0, w: unit * 1.3, h: unit * 1.2, fx: 8, fy: -14, fr: 30 },
    { x: unit * 3.7, y: unit * 1.4, w: unit * 1.3, h: unit * 1.2, fx: 12, fy: 2, fr: -18 },
    { x: unit * 3.7, y: unit * 2.8, w: unit * 1.3, h: unit * 1.2, fx: 7, fy: 8, fr: 22 },
    // bottom curve (3 pieces)
    { x: 0, y: unit * 4, w: unit * 1.8, h: unit * 1, fx: -5, fy: 12, fr: -15 },
    { x: unit * 1.6, y: unit * 4.3, w: unit * 1.8, h: unit * 0.7, fx: 0, fy: 14, fr: 10 },
    { x: unit * 3.2, y: unit * 4, w: unit * 1.8, h: unit * 1, fx: 5, fy: 11, fr: 20 },
  ];

  return (
    <div
      style={{
        width: size,
        height: size,
        position: "relative",
        flexShrink: 0,
      }}
    >
      <svg
        viewBox={`0 0 ${size} ${size}`}
        width={size}
        height={size}
        style={{ overflow: "visible" }}
      >
        {blocks.map((b, i) => (
          <rect
            key={i}
            x={b.x}
            y={b.y}
            width={b.w}
            height={b.h}
            rx={unit * 0.15}
            fill="#fff"
            className={`logo-fragment ${fragmenting ? "fragmenting" : ""}`}
            style={{
              "--fx": `${b.fx}px`,
              "--fy": `${b.fy}px`,
              "--fr": `${b.fr}deg`,
              animationDelay: `${i * 0.08}s`,
              transformOrigin: `${b.x + b.w / 2}px ${b.y + b.h / 2}px`,
            } as React.CSSProperties}
          />
        ))}
      </svg>

      {/* Rainbow ring when loading */}
      {fragmenting && (
        <div
          style={{
            position: "absolute",
            inset: -3,
            borderRadius: "50%",
            opacity: 0.6,
          }}
          className="rainbow-border"
        />
      )}
    </div>
  );
}
