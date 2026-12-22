"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { drawContourRibbons } from "@/lib/hero/contours";

type MotionState = "active" | "paused" | "static";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function HeroLiquidContours() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const elapsedRef = useRef(0);
  const [ready, setReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  const shouldAnimate = ready && !reducedMotion && !userPaused && isVisible && tabVisible;
  const motionState: MotionState = reducedMotion
    ? "static"
    : userPaused || !isVisible || !tabVisible
      ? "paused"
      : "active";

  useEffect(() => {
    const media = window.matchMedia(REDUCED_MOTION_QUERY);
    const updatePreference = () => setReducedMotion(media.matches);
    updatePreference();
    media.addEventListener("change", updatePreference);

    const handleVisibility = () => setTabVisible(!document.hidden);
    handleVisibility();
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      media.removeEventListener("change", updatePreference);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (typeof IntersectionObserver === "undefined") return;

    const target = canvas.parentElement ?? canvas;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.01 },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      return;
    }
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId: number | null = null;
    let lastTimestamp: number | null = null;
    let disposed = false;

    const renderFrame = () => {
      if (width <= 0 || height <= 0) return;
      drawContourRibbons(ctx, width, height, elapsedRef.current);
    };

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      const nextWidth = Math.round(rect.width);
      const nextHeight = Math.round(rect.height);
      if (nextWidth <= 0 || nextHeight <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = nextWidth;
      height = nextHeight;

      const pixelWidth = Math.round(nextWidth * dpr);
      const pixelHeight = Math.round(nextHeight * dpr);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderFrame();
    };

    syncSize();
    if (!ready) {
      queueMicrotask(() => {
        if (!disposed) {
          setReady(true);
        }
      });
    }

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => syncSize())
        : null;
    if (resizeObserver) {
      resizeObserver.observe(canvas);
    } else {
      window.addEventListener("resize", syncSize);
    }

    if (shouldAnimate) {
      const tick = (timestamp: number) => {
        if (disposed) return;
        if (lastTimestamp !== null) {
          const dt = Math.min(0.05, Math.max(0, (timestamp - lastTimestamp) / 1000));
          elapsedRef.current += dt;
        }
        lastTimestamp = timestamp;
        renderFrame();
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else {
        window.removeEventListener("resize", syncSize);
      }
    };
  }, [ready, shouldAnimate]);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="hero-liquid-canvas"
        aria-hidden="true"
        data-ready={ready ? "true" : "false"}
        data-motion={motionState}
      />
      {ready && !reducedMotion ? (
        <button
          type="button"
          className="hero-motion-toggle"
          onClick={() => setUserPaused((paused) => !paused)}
          aria-label={
            userPaused ? "Play background animation" : "Pause background animation"
          }
        >
          {userPaused ? (
            <>
              <Play size={14} aria-hidden="true" />
              <span>Play</span>
            </>
          ) : (
            <>
              <Pause size={14} aria-hidden="true" />
              <span>Pause</span>
            </>
          )}
        </button>
      ) : null}
    </>
  );
}
