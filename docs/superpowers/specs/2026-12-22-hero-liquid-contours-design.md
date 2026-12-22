# Hero Liquid Topographic Contours Design

## Goal

Replace the static hero background feel on `/` with smoothly animated, liquid flowing green ribbon/topographic contour lines inside `.mint-hero`, preserving the existing Mint visual identity, readability, layout geometry, and zero-JS fallback.

## Architecture

- **`src/lib/hero/contours.ts`**: Pure, zero-dependency contour geometry and Canvas 2D renderer.
  - Builds two sweeping ribbon families (left and right flanks, mirroring `public/mint-contours.svg`) so the center remains calm behind the serif heading, copy, and primary CTA.
  - Displaces each curve using layered, incommensurate harmonic waves parameterized by arc position `u ∈ [0, 1]`, line index `i`, and elapsed time `t` (in seconds), creating organic liquid drift and breathing spacing between adjacent lines.
  - Uses repo mint/sage green tones around `#78af92`, `#5da07f` (index contours every 5th line), and `#9ec9b2` (soft highlight strokes).
- **`src/components/hero-liquid-contours.tsx`**: Minimal `"use client"` component rendering:
  - A full-bleed decorative `<canvas aria-hidden="true">` positioned behind `.mint-hero-copy`.
  - Sets `data-ready="true"` only after acquiring a 2D context and painting the first frame, ensuring `public/mint-contours.svg` remains visible before hydration, with JS disabled, or if canvas creation fails.
  - Tracks `data-motion="active" | "paused" | "static"` for observability and testing.
  - Scales backing store by `min(window.devicePixelRatio || 1, 2)` and updates via `ResizeObserver`.
  - Pauses its `requestAnimationFrame` loop when `prefers-reduced-motion: reduce` matches, the document tab is hidden (`visibilitychange`), the hero scrolls out of view (`IntersectionObserver`), or the user activates the Pause button.
  - Renders a quiet keyboard-accessible toggle button (`Pause background animation` / `Play background animation`, without `aria-pressed`) in the bottom-right corner when motion is allowed (WCAG 2.2.2 Pause, Stop, Hide).
- **`src/components/hero.tsx`**: Remains a Server Component; mounts `<HeroLiquidContours />` as a sibling behind `.mint-hero-copy`.
- **`src/styles/public.css`**: Adds `position: relative; overflow: hidden;` to `.mint-hero`, keeps `public/mint-contours.svg` as CSS fallback background, elevates `.mint-hero-copy` above the canvas (`position: relative; z-index: 1`), and styles `.hero-liquid-canvas` and `.hero-motion-toggle`.

## Safety & Verification

- **Unit tests (`tests/unit/hero-contours.test.ts`)**: Verify deterministic ribbon generation, finite coordinates, left/right flanking geometry, index contour variation, and liquid motion over time.
- **E2E tests (`tests/e2e/mint-home.spec.ts`)**: Verify canvas readiness, zero layout shift/overflow on mobile and desktop, pause/play toggle behavior, and static reduced-motion handling.
- **Checks**: `npm run typecheck`, `npm run lint`, `npm test`, relevant Playwright specs, and `npm run build`.
