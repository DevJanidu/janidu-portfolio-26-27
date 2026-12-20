"use client";

import { useEffect } from "react";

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
  maxFlakes = 140,
  color = "165,208,255",
  toggle = false,
  zIndex = 9999,
}: {
  maxFlakes?: number;
  color?: string;
  toggle?: boolean;
  zIndex?: number;
}) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const KEY = "snow-off";
    let off = false;
    if (toggle) {
      try {
        off = window.localStorage.getItem(KEY) === "1";
      } catch {
        // Ignore storage errors
      }
    }

    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    Object.assign(canvas.style, {
      position: "fixed",
      inset: "0",
      width: "100%",
      height: "100%",
      pointerEvents: "none",
      zIndex: String(zIndex),
    });
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      canvas.remove();
      return;
    }

    let W = window.innerWidth;
    let H = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const flakes: Flake[] = [];
    let raf: number | null = null;
    let wind = 0;
    let windTarget = 0;

    function makeFlake(randomY: boolean): Flake {
      const r =
        Math.random() < 0.15
          ? 3 + Math.random() * 3
          : 0.8 + Math.random() * 2.2;
      return {
        x: Math.random() * W,
        y: randomY ? Math.random() * H : -10,
        r,
        vy: 0.3 + r * 0.25 + Math.random() * 0.3,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.005 + Math.random() * 0.015,
        rot: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.02,
        alpha: 0.45 + Math.random() * 0.55,
        crystal: r > 3,
      };
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(maxFlakes * Math.min(1, W / 1400));
      while (flakes.length < target) flakes.push(makeFlake(true));
      flakes.length = Math.min(flakes.length, target);
    }

    function drawCrystal(f: Flake) {
      ctx!.save();
      ctx!.translate(f.x, f.y);
      ctx!.rotate(f.rot);
      ctx!.strokeStyle = `rgba(${color},${f.alpha})`;
      ctx!.lineWidth = 1.15;
      ctx!.lineCap = "round";
      ctx!.beginPath();
      for (let i = 0; i < 6; i++) {
        ctx!.rotate(Math.PI / 3);
        ctx!.moveTo(0, 0);
        ctx!.lineTo(0, f.r * 2);
        ctx!.moveTo(0, f.r * 1.2);
        ctx!.lineTo(f.r * 0.5, f.r * 1.6);
        ctx!.moveTo(0, f.r * 1.2);
        ctx!.lineTo(-f.r * 0.5, f.r * 1.6);
      }
      ctx!.stroke();
      ctx!.restore();
    }

    function tick() {
      ctx!.clearRect(0, 0, W, H);
      if (Math.random() < 0.003) windTarget = (Math.random() - 0.5) * 1.2;
      wind += (windTarget - wind) * 0.01;

      for (const f of flakes) {
        f.sway += f.swaySpeed;
        f.rot += f.rotSpeed;
        f.y += f.vy;
        f.x += Math.sin(f.sway) * 0.4 + wind * (f.r / 3);
        if (f.y > H + 10) Object.assign(f, makeFlake(false));
        if (f.x > W + 10) f.x = -10;
        if (f.x < -10) f.x = W + 10;

        if (f.crystal) {
          drawCrystal(f);
        } else {
          ctx!.beginPath();
          ctx!.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(${color},${f.alpha})`;
          ctx!.fill();
        }
      }
      raf = window.requestAnimationFrame(tick);
    }

    function start() {
      if (raf === null && !off) {
        canvas.style.display = "";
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

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("resize", resize);

    let btn: HTMLButtonElement | null = null;
    if (toggle) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "\u2744";
      btn.title = "Toggle snow";
      btn.setAttribute("aria-label", "Toggle snow effect");
      Object.assign(btn.style, {
        position: "fixed",
        bottom: "16px",
        left: "16px",
        zIndex: String(zIndex + 1),
        width: "40px",
        height: "40px",
        borderRadius: "50%",
        border: "1px solid rgba(255,255,255,0.22)",
        background: "rgba(9, 28, 68, 0.72)",
        color: "#fff",
        fontSize: "18px",
        cursor: "pointer",
        backdropFilter: "blur(4px)",
        opacity: off ? "0.5" : "1",
      });
      btn.onclick = () => {
        off = !off;
        try {
          window.localStorage.setItem(KEY, off ? "1" : "0");
        } catch {
          // Ignore storage errors
        }
        if (btn) btn.style.opacity = off ? "0.5" : "1";
        if (off) stop();
        else start();
      };
      document.body.appendChild(btn);
    }

    resize();
    start();

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", resize);
      canvas.remove();
      if (btn) btn.remove();
    };
  }, [maxFlakes, color, toggle, zIndex]);

  return null;
}