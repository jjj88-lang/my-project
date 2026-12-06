"use client";

import { useEffect, useRef } from "react";

/**
 * A quiet field of stars behind the hero. Drawn once for visitors who prefer
 * reduced motion; otherwise stars twinkle slowly and the loop pauses whenever
 * the hero is off screen or the tab is hidden.
 */
export function StarField({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let running = false;
    let stars: { x: number; y: number; r: number; a: number; s: number; p: number }[] = [];

    // Deterministic pseudo-random so the sky looks the same on every visit.
    let seed = 7;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed = 7;
      const count = Math.round(Math.min(220, (width * height) / 6500));
      stars = Array.from({ length: count }, () => ({
        x: rand() * width,
        y: rand() * height,
        r: 0.3 + rand() * 1.1,
        a: 0.15 + rand() * 0.6,
        s: 0.3 + rand() * 0.9,
        p: rand() * Math.PI * 2,
      }));
      draw(0);
    };

    const draw = (t: number) => {
      const { width, height } = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, width, height);
      for (const st of stars) {
        const tw = reduce ? 1 : 0.65 + 0.35 * Math.sin(t * 0.0006 * st.s + st.p);
        ctx.globalAlpha = st.a * tw;
        ctx.fillStyle = "#e9ecf5";
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const loop = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduce) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? start() : stop()));
    io.observe(canvas);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}
