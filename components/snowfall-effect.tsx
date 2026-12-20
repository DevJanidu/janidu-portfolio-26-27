"use client";

import { useEffect, useSyncExternalStore } from "react";

const STORAGE_KEY = "jd_snow_enabled";
const EVENT_NAME = "jd-snow-change";

function readInitialPreference(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "1") return true;
    if (saved === "0") return false;
  } catch {
    // Ignore storage errors
  }
  // Off by default on mobile (<768px), enabled on desktop by default
  return window.innerWidth >= 768;
}

function subscribeSnow(cb: () => void) {
  window.addEventListener(EVENT_NAME, cb);
  window.addEventListener("storage", cb);
  window.addEventListener("resize", cb);
  return () => {
    window.removeEventListener(EVENT_NAME, cb);
    window.removeEventListener("storage", cb);
    window.removeEventListener("resize", cb);
  };
}

export function useSnowToggle(snowfallAvailable: boolean) {
  const enabled = useSyncExternalStore(
    subscribeSnow,
    () => (snowfallAvailable ? readInitialPreference() : false),
    () => false
  );

  function toggle() {
    const next = !enabled;
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new Event(EVENT_NAME));
  }

  return { enabled, toggle };
}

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
  maxFlakes = 90,
  color = "219,234,254",
  enabled = false,
}: {
  maxFlakes?: number;
  color?: string;
  enabled?: boolean;
}) {
  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const hero = document.getElementById("top");
    const host = document.getElementById("hero-snow-host") || hero || document.body;
    const isHeroScoped = host.id === "hero-snow-host";

    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    Object.assign(canvas.style, {
      position: isHeroScoped ? "absolute" : "fixed",
      inset: "0",
      width: "100%",
      height: "100%",
      pointerEvents: "none",
      zIndex: "1",
    });
    host.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      canvas.remove();
      return;
    }

    let W = host.clientWidth || window.innerWidth;
    let H = host.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const flakes: Flake[] = [];
    let raf: number | null = null;
    let wind = 0;
    let windTarget = 0;
    let inView = true;

    function makeFlake(randomY: boolean): Flake {
      const r =
        Math.random() < 0.14
          ? 2.6 + Math.random() * 2.4
          : 0.8 + Math.random() * 1.8;
      return {
        x: Math.random() * W,
        y: randomY ? Math.random() * H : -10,
        r,
        vy: 0.25 + r * 0.2 + Math.random() * 0.25,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.004 + Math.random() * 0.012,
        rot: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.015,
        alpha: 0.24 + Math.random() * 0.34,
        crystal: r > 2.6,
      };
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = host.clientWidth || window.innerWidth;
      H = host.clientHeight || window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(maxFlakes * Math.min(1, W / 1200));
      while (flakes.length < target) flakes.push(makeFlake(true));
      flakes.length = Math.min(flakes.length, target);
    }

    function drawCrystal(f: Flake) {
      ctx!.save();
      ctx!.translate(f.x, f.y);
      ctx!.rotate(f.rot);
      ctx!.strokeStyle = `rgba(${color},${f.alpha})`;
      ctx!.lineWidth = 1;
      ctx!.lineCap = "round";
      ctx!.beginPath();
      for (let i = 0; i < 6; i++) {
        ctx!.rotate(Math.PI / 3);
        ctx!.moveTo(0, 0);
        ctx!.lineTo(0, f.r * 2);
        ctx!.moveTo(0, f.r * 1.2);
        ctx!.lineTo(f.r * 0.45, f.r * 1.55);
        ctx!.moveTo(0, f.r * 1.2);
        ctx!.lineTo(-f.r * 0.45, f.r * 1.55);
      }
      ctx!.stroke();
      ctx!.restore();
    }

    function tick() {
      ctx!.clearRect(0, 0, W, H);
      if (Math.random() < 0.003) windTarget = (Math.random() - 0.5) * 1.0;
      wind += (windTarget - wind) * 0.01;

      for (const f of flakes) {
        f.sway += f.swaySpeed;
        f.rot += f.rotSpeed;
        f.y += f.vy;
        f.x += Math.sin(f.sway) * 0.35 + wind * (f.r / 3);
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
      if (raf === null && inView && !document.hidden) {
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

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
        if (inView) start();
        else stop();
      },
      { threshold: 0.01 }
    );
    observer.observe(host);

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("resize", resize);

    resize();
    start();

    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", resize);
      canvas.remove();
    };
  }, [maxFlakes, color, enabled]);

  return null;
}
