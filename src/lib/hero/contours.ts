export type ContourSide = "left" | "right";

export interface ContourPoint {
  x: number;
  y: number;
}

export interface ContourRibbon {
  side: ContourSide;
  index: number;
  isIndex: boolean;
  color: string;
  opacity: number;
  width: number;
  points: ContourPoint[];
}

export interface ContourConfig {
  linesPerSide: number;
  segments: number;
  baseWidth: number;
  baseHeight: number;
}

export const DEFAULT_CONTOUR_CONFIG: ContourConfig = {
  linesPerSide: 18,
  segments: 36,
  baseWidth: 1200,
  baseHeight: 540,
};

interface CubicCurve {
  p0: ContourPoint;
  p1: ContourPoint;
  p2: ContourPoint;
  p3: ContourPoint;
}

// Mirrors the framing in public/mint-contours.svg so the hero center stays calm.
const LEFT_BASE_CURVE: CubicCurve = {
  p0: { x: -110, y: 20 },
  p1: { x: 245, y: 155 },
  p2: { x: -50, y: 380 },
  p3: { x: 375, y: 615 },
};

const RIGHT_BASE_CURVE: CubicCurve = {
  p0: { x: 825, y: -225 },
  p1: { x: 1280, y: -55 },
  p2: { x: 935, y: 195 },
  p3: { x: 1345, y: 360 },
};

const CONTOUR_COLORS = {
  base: "#78af92",
  index: "#4d9472",
  highlight: "#90c2a7",
} as const;

function evalCubic(curve: CubicCurve, t: number): ContourPoint {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  const a = mt2 * mt;
  const b = 3 * mt2 * t;
  const c = 3 * mt * t2;
  const d = t2 * t;

  return {
    x: a * curve.p0.x + b * curve.p1.x + c * curve.p2.x + d * curve.p3.x,
    y: a * curve.p0.y + b * curve.p1.y + c * curve.p2.y + d * curve.p3.y,
  };
}

function evalCubicTangent(curve: CubicCurve, t: number): ContourPoint {
  const mt = 1 - t;
  const a = 3 * mt * mt;
  const b = 6 * mt * t;
  const c = 3 * t * t;

  return {
    x:
      a * (curve.p1.x - curve.p0.x) +
      b * (curve.p2.x - curve.p1.x) +
      c * (curve.p3.x - curve.p2.x),
    y:
      a * (curve.p1.y - curve.p0.y) +
      b * (curve.p2.y - curve.p1.y) +
      c * (curve.p3.y - curve.p2.y),
  };
}

function pickStrokeStyle(index: number, total: number, time: number, sidePhase: number) {
  const isIndex = index % 5 === 0;
  const edgeFade = Math.sin((index / Math.max(total - 1, 1)) * Math.PI);
  const shimmer = 0.06 * Math.sin(time * 0.45 + index * 0.42 + sidePhase);

  if (isIndex) {
    return {
      isIndex: true,
      color: CONTOUR_COLORS.index,
      width: 1.3,
      opacity: Math.min(0.68, Math.max(0.28, 0.44 + edgeFade * 0.14 + shimmer)),
    };
  }

  const isHighlight = index % 3 === 1;
  return {
    isIndex: false,
    color: isHighlight ? CONTOUR_COLORS.highlight : CONTOUR_COLORS.base,
    width: isHighlight ? 0.85 : 0.95,
    opacity: Math.min(0.62, Math.max(0.2, 0.34 + edgeFade * 0.18 + shimmer)),
  };
}

export function sampleContourRibbons(
  width: number,
  height: number,
  timeSeconds: number,
  config: ContourConfig = DEFAULT_CONTOUR_CONFIG,
): ContourRibbon[] {
  if (width <= 0 || height <= 0) {
    return [];
  }

  const { linesPerSide, segments, baseWidth, baseHeight } = config;
  const sx = width / baseWidth;
  const sy = height / baseHeight;
  const amplitudeScale = Math.min(1.18, Math.max(0.55, Math.min(sx, sy)));
  const ribbons: ContourRibbon[] = [];
  const sides: Array<{ side: ContourSide; curve: CubicCurve; phase: number; spacing: number }> = [
    { side: "left", curve: LEFT_BASE_CURVE, phase: 0, spacing: 11.5 },
    { side: "right", curve: RIGHT_BASE_CURVE, phase: 2.35, spacing: 12.2 },
  ];

  for (const { side, curve, phase, spacing } of sides) {
    for (let i = 0; i < linesPerSide; i++) {
      const style = pickStrokeStyle(i, linesPerSide, timeSeconds, phase);
      const layerRatio = i / Math.max(linesPerSide - 1, 1);
      const yOffset = (i - linesPerSide * 0.12) * spacing;
      const points: ContourPoint[] = [];

      for (let s = 0; s <= segments; s++) {
        const u = s / segments;
        const base = evalCubic(curve, u);
        const tangent = evalCubicTangent(curve, u);
        const len = Math.hypot(tangent.x, tangent.y) || 1;
        const nx = -tangent.y / len;
        const ny = tangent.x / len;

        // Layered incommensurate waves yield smooth, liquid ribbon flow and contour breathing.
        const primarySwell = Math.sin(u * 4.35 - timeSeconds * 0.62 + i * 0.25 + phase);
        const secondaryRipple = Math.sin(u * 7.9 + timeSeconds * 0.44 - i * 0.34 + phase * 1.6);
        const breathEnvelope =
          Math.cos(u * 2.55 + timeSeconds * 0.33 + layerRatio * 2.4 + phase) *
          Math.sin(timeSeconds * 0.29 + i * 0.22 + phase);

        const normalOffset =
          (primarySwell * 20 + secondaryRipple * 9.5 + breathEnvelope * 14) *
          amplitudeScale;

        const driftX =
          Math.cos(u * 3.8 + timeSeconds * 0.38 + i * 0.19 + phase) *
          11 *
          amplitudeScale;
        const driftY =
          Math.sin(u * 3.2 - timeSeconds * 0.27 + i * 0.28 + phase) *
          8.5 *
          amplitudeScale;

        // Fan spacing gently breathes like elevation contours on shifting liquid.
        const localSpread =
          (layerRatio - 0.5) *
          26 *
          Math.sin(u * 3.1 - timeSeconds * 0.4 + phase) *
          amplitudeScale;

        const x = (base.x + nx * (normalOffset + localSpread)) * sx + driftX;
        const y = (base.y + yOffset + ny * (normalOffset + localSpread)) * sy + driftY;

        points.push({ x, y });
      }

      ribbons.push({
        side,
        index: i,
        isIndex: style.isIndex,
        color: style.color,
        opacity: style.opacity,
        width: style.width,
        points,
      });
    }
  }

  return ribbons;
}

export function drawContourRibbons(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSeconds: number,
  config: ContourConfig = DEFAULT_CONTOUR_CONFIG,
): void {
  ctx.clearRect(0, 0, width, height);

  const ribbons = sampleContourRibbons(width, height, timeSeconds, config);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (const ribbon of ribbons) {
    const { points } = ribbon;
    if (points.length < 2) continue;

    ctx.beginPath();
    ctx.strokeStyle = ribbon.color;
    ctx.globalAlpha = ribbon.opacity;
    ctx.lineWidth = ribbon.width;

    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length - 1; i++) {
      const midX = (points[i].x + points[i + 1].x) * 0.5;
      const midY = (points[i].y + points[i + 1].y) * 0.5;
      ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
    }

    const last = points[points.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
}
