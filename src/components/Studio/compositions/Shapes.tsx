/**
 * Shapes — Configurable particle/decoration shapes for all compositions.
 * Supports: circle, square, diamond, triangle, star, hexagon, ring, cross, heart.
 */
import React from "react";

export type ShapeType =
  | "circle"
  | "square"
  | "diamond"
  | "triangle"
  | "star"
  | "hexagon"
  | "ring"
  | "cross"
  | "heart";

export const SHAPE_OPTIONS: { id: ShapeType; label: string; preview: string }[] = [
  { id: "circle", label: "Circle", preview: "●" },
  { id: "square", label: "Square", preview: "■" },
  { id: "diamond", label: "Diamond", preview: "◆" },
  { id: "triangle", label: "Triangle", preview: "▲" },
  { id: "star", label: "Star", preview: "★" },
  { id: "hexagon", label: "Hexagon", preview: "⬡" },
  { id: "ring", label: "Ring", preview: "○" },
  { id: "cross", label: "Cross", preview: "✚" },
  { id: "heart", label: "Heart", preview: "♥" },
];

interface ShapeProps {
  type: ShapeType;
  size: number;
  color: string;
  opacity?: number;
  rotation?: number;
  glow?: boolean;
  style?: React.CSSProperties;
}

/**
 * Renders an SVG-based shape. Drop-in replacement for hardcoded circles.
 */
export const Shape: React.FC<ShapeProps> = ({
  type,
  size,
  color,
  opacity = 1,
  rotation = 0,
  glow = false,
  style,
}) => {
  const half = size / 2;
  const glowFilter = glow ? `drop-shadow(0 0 ${size * 0.4}px ${color})` : undefined;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{
        opacity,
        transform: `rotate(${rotation}deg)`,
        filter: glowFilter,
        overflow: "visible",
        ...style,
      }}
    >
      {renderShape(type, size, half, color)}
    </svg>
  );
};

function renderShape(type: ShapeType, size: number, half: number, color: string) {
  switch (type) {
    case "circle":
      return <circle cx={half} cy={half} r={half * 0.9} fill={color} />;

    case "square":
      return (
        <rect
          x={size * 0.1}
          y={size * 0.1}
          width={size * 0.8}
          height={size * 0.8}
          rx={size * 0.05}
          fill={color}
        />
      );

    case "diamond":
      return (
        <polygon
          points={`${half},${size * 0.05} ${size * 0.95},${half} ${half},${size * 0.95} ${size * 0.05},${half}`}
          fill={color}
        />
      );

    case "triangle":
      return (
        <polygon
          points={`${half},${size * 0.05} ${size * 0.95},${size * 0.9} ${size * 0.05},${size * 0.9}`}
          fill={color}
        />
      );

    case "star": {
      const points = starPoints(half, half, half * 0.9, half * 0.4, 5);
      return <polygon points={points} fill={color} />;
    }

    case "hexagon": {
      const pts = polygonPoints(half, half, half * 0.9, 6);
      return <polygon points={pts} fill={color} />;
    }

    case "ring":
      return (
        <circle
          cx={half}
          cy={half}
          r={half * 0.75}
          fill="none"
          stroke={color}
          strokeWidth={size * 0.12}
        />
      );

    case "cross": {
      const t = size * 0.25; // thickness
      return (
        <path
          d={`M${half - t / 2},${size * 0.1} h${t} v${half - t / 2 - size * 0.1} h${half - t / 2 - size * 0.1} v${t} h${-(half - t / 2 - size * 0.1)} v${half - t / 2 - size * 0.1} h${-t} v${-(half - t / 2 - size * 0.1)} h${-(half - t / 2 - size * 0.1)} v${-t} h${half - t / 2 - size * 0.1} z`}
          fill={color}
        />
      );
    }

    case "heart": {
      const s = size;
      return (
        <path
          d={`M${s / 2},${s * 0.85} C${s * 0.1},${s * 0.55} ${s * 0.0},${s * 0.2} ${s * 0.25},${s * 0.15} C${s * 0.4},${s * 0.1} ${s / 2},${s * 0.25} ${s / 2},${s * 0.35} C${s / 2},${s * 0.25} ${s * 0.6},${s * 0.1} ${s * 0.75},${s * 0.15} C${s * 1.0},${s * 0.2} ${s * 0.9},${s * 0.55} ${s / 2},${s * 0.85} Z`}
          fill={color}
        />
      );
    }

    default:
      return <circle cx={half} cy={half} r={half * 0.9} fill={color} />;
  }
}

/** Generate star polygon points */
function starPoints(cx: number, cy: number, outerR: number, innerR: number, n: number): string {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI * i) / n - Math.PI / 2;
    pts.push(`${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`);
  }
  return pts.join(" ");
}

/** Generate regular polygon points */
function polygonPoints(cx: number, cy: number, r: number, sides: number): string {
  const pts: string[] = [];
  for (let i = 0; i < sides; i++) {
    const angle = (2 * Math.PI * i) / sides - Math.PI / 2;
    pts.push(`${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`);
  }
  return pts.join(" ");
}
