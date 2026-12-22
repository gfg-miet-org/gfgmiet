import { describe, expect, test } from "vitest";
import {
  DEFAULT_CONTOUR_CONFIG,
  sampleContourRibbons,
  type ContourRibbon,
} from "@/lib/hero/contours";

describe("hero liquid contour geometry", () => {
  test("generates balanced left and right ribbon families with finite points", () => {
    const ribbons = sampleContourRibbons(1200, 516, 0);
    expect(ribbons.length).toBe(DEFAULT_CONTOUR_CONFIG.linesPerSide * 2);

    const left = ribbons.filter((r: ContourRibbon) => r.side === "left");
    const right = ribbons.filter((r: ContourRibbon) => r.side === "right");
    expect(left.length).toBe(DEFAULT_CONTOUR_CONFIG.linesPerSide);
    expect(right.length).toBe(DEFAULT_CONTOUR_CONFIG.linesPerSide);

    for (const ribbon of ribbons) {
      expect(ribbon.points.length).toBe(DEFAULT_CONTOUR_CONFIG.segments + 1);
      expect(ribbon.opacity).toBeGreaterThan(0);
      expect(ribbon.opacity).toBeLessThanOrEqual(1);
      expect(ribbon.width).toBeGreaterThan(0);
      for (const point of ribbon.points) {
        expect(Number.isFinite(point.x)).toBe(true);
        expect(Number.isFinite(point.y)).toBe(true);
      }
    }
  });

  test("keeps left ribbons on the left flank and right ribbons on the right flank", () => {
    const width = 1200;
    const ribbons = sampleContourRibbons(width, 516, 1.5);

    const leftAvgX =
      ribbons
        .filter((r) => r.side === "left")
        .flatMap((r) => r.points)
        .reduce((sum, p) => sum + p.x, 0) /
      (DEFAULT_CONTOUR_CONFIG.linesPerSide *
        (DEFAULT_CONTOUR_CONFIG.segments + 1));

    const rightAvgX =
      ribbons
        .filter((r) => r.side === "right")
        .flatMap((r) => r.points)
        .reduce((sum, p) => sum + p.x, 0) /
      (DEFAULT_CONTOUR_CONFIG.linesPerSide *
        (DEFAULT_CONTOUR_CONFIG.segments + 1));

    expect(leftAvgX).toBeLessThan(width * 0.35);
    expect(rightAvgX).toBeGreaterThan(width * 0.65);
  });

  test("is deterministic for the same dimensions and timestamp", () => {
    const first = sampleContourRibbons(1024, 516, 3.25);
    const second = sampleContourRibbons(1024, 516, 3.25);
    expect(first).toEqual(second);
  });

  test("flows smoothly over time with varying liquid displacement", () => {
    const t0 = sampleContourRibbons(1200, 516, 0);
    const t2 = sampleContourRibbons(1200, 516, 2.4);

    let maxDelta = 0;
    for (let i = 0; i < t0.length; i++) {
      for (let j = 0; j < t0[i].points.length; j++) {
        const dx = Math.abs(t2[i].points[j].x - t0[i].points[j].x);
        const dy = Math.abs(t2[i].points[j].y - t0[i].points[j].y);
        maxDelta = Math.max(maxDelta, dx, dy);
      }
    }

    expect(maxDelta).toBeGreaterThan(4);
    expect(maxDelta).toBeLessThan(120);
  });

  test("handles zero or negative dimensions safely", () => {
    expect(sampleContourRibbons(0, 516, 0)).toEqual([]);
    expect(sampleContourRibbons(1200, -10, 0)).toEqual([]);
  });

  test("includes subtle topographic index contours with thicker strokes", () => {
    const ribbons = sampleContourRibbons(1200, 516, 0);
    const widths = new Set(ribbons.map((r) => Number(r.width.toFixed(2))));
    expect(widths.size).toBeGreaterThan(1);
    const indexLines = ribbons.filter((r) => r.isIndex);
    expect(indexLines.length).toBeGreaterThan(0);
    expect(indexLines.every((r) => r.width >= 1.1)).toBe(true);
  });
});
