"use client";

import { useEffect, useRef } from "react";

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  sway: number;
  swaySpeed: number;
  rot: number;
  rotSpeed: number;
  alpha: number;
  crystal: boolean;
}

export function SnowfallEffect({
  maxFlakes = 85,
  enabled = false,
}: {
  maxFlakes?: number;
  enabled?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = window.innerWidth;
    let H = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const flakes: Flake[] = [];
    let raf: number | null = null;
    let wind = 0;
    let windTarget = 0;

    function makeFlake(randomY: boolean): Flake {
      const crystal = Math.random() < 0.16;
      const r = crystal
        ? 3.0 + Math.random() * 2.4
        : 1.1 + Math.random() * 1.6;
      return {
        x: Math.random() * W,
        y: randomY ? Math.random() * H : -12,
        r,
        vy: 0.3 + r * 0.18 + Math.random() * 0.28,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.005 + Math.random() * 0.012,
        rot: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.015,
        alpha: 0.32 + Math.random() * 0.32,
        crystal,
      };
    }

    function resize() {
      if (!canvas) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(W * dpr));
      canvas.height = Math.max(1, Math.floor(H * dpr));
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Visible on both mobile (min 34) and desktop (up to maxFlakes)
      const target =
        W < 768
          ? Math.max(34, Math.round(maxFlakes * (W / 860)))
          : Math.min(maxFlakes, Math.max(48, Math.round(maxFlakes * (W / 1280))));
      while (flakes.length < target) flakes.push(makeFlake(true));
      flakes.length = Math.min(flakes.length, target);
    }

    function drawCrystal(f: Flake) {
      ctx!.save();
      ctx!.translate(f.x, f.y);
      ctx!.rotate(f.rot);
      ctx!.strokeStyle = `rgba(56,189,248,${(f.alpha * 0.95).toFixed(3)})`;
      ctx!.lineWidth = 1.15;
      ctx!.lineCap = "round";
      ctx!.beginPath();
      for (let i = 0; i < 6; i++) {
        ctx!.rotate(Math.PI / 3);
        ctx!.moveTo(0, 0);
        ctx!.lineTo(0, f.r * 2);
        ctx!.moveTo(0, f.r * 1.15);
        ctx!.lineTo(f.r * 0.45, f.r * 1.55);
        ctx!.moveTo(0, f.r * 1.15);
        ctx!.lineTo(-f.r * 0.45, f.r * 1.55);
      }
      ctx!.stroke();
      ctx!.beginPath();
      ctx!.arc(0, 0, Math.max(0.8, f.r * 0.3), 0, Math.PI * 2);
      ctx!.fillStyle = `rgba(255,255,255,${Math.min(0.85, f.alpha + 0.15).toFixed(3)})`;
      ctx!.fill();
      ctx!.restore();
    }

    function tick() {
      ctx!.clearRect(0, 0, W, H);
      if (Math.random() < 0.003) windTarget = (Math.random() - 0.5) * 0.9;
      wind += (windTarget - wind) * 0.01;

      for (const f of flakes) {
        f.sway += f.swaySpeed;
        f.rot += f.rotSpeed;
        f.y += f.vy;
        f.x += Math.sin(f.sway) * 0.35 + wind * (f.r / 3);
        if (f.y > H + 12) Object.assign(f, makeFlake(false));
        if (f.x > W + 12) f.x = -12;
        if (f.x < -12) f.x = W + 12;

        if (f.crystal) {
          drawCrystal(f);
        } else {
          // Soft glacier-blue outer glow + crisp white core (visible on dark & light pages)
          ctx!.beginPath();
          ctx!.arc(f.x, f.y, f.r + 0.45, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(56,189,248,${(f.alpha * 0.7).toFixed(3)})`;
          ctx!.fill();

          ctx!.beginPath();
          ctx!.arc(f.x, f.y, Math.max(0.6, f.r * 0.72), 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(255,255,255,${Math.min(0.9, f.alpha + 0.18).toFixed(3)})`;
          ctx!.fill();
        }
      }
      raf = window.requestAnimationFrame(tick);
    }

    function start() {
      if (raf === null && !document.hidden && !motionQuery.matches) {
        tick();
      }
    }

    function stop() {
      if (raf !== null) {
        window.cancelAnimationFrame(raf);
        raf = null;
      }
      ctx!.clearRect(0, 0, W, H);
    }

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    const onMotionChange = () => {
      if (motionQuery.matches) stop();
      else start();
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("resize", resize);
    motionQuery.addEventListener("change", onMotionChange);

    resize();
    start();

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", resize);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, [maxFlakes, enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[35] h-full w-full"
    />
  );
}
