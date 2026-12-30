"use client";

import createGlobe, { COBEOptions } from "cobe";
import { useMotionValue, useSpring } from "motion/react";
import { useEffect, useMemo, useRef } from "react";
import { useTheme } from "next-themes";


import { cn } from "@/lib/utils";

const DRAG_SENSITIVITY = 0.007;

const SUKOHARJO = { lat: -7.6819, lng: 110.8378 };
const INITIAL_PHI = 1.5 * Math.PI - (SUKOHARJO.lng * Math.PI) / 180;
const INITIAL_THETA = -0.35;
const MIN_THETA = -1.2;
const MAX_THETA = 1.2;

const clampTheta = (v: number) => Math.max(MIN_THETA, Math.min(MAX_THETA, v));

const GLOBE_CONFIG: COBEOptions = {
  width: 800,
  height: 800,
  onRender: () => {},
  devicePixelRatio: 2,
  phi: INITIAL_PHI,
  theta: INITIAL_THETA,
  dark: 0,
  diffuse: 0.6,
  mapSamples: 22000,
  mapBrightness: 1.4,
  baseColor: [0.85, 0.91, 1],
  markerColor: [1, 1, 1],
  glowColor: [0.15, 0.38, 0.92],
  markers: [{ location: [SUKOHARJO.lat, SUKOHARJO.lng], size: 0.06 }],
};

export function Globe({
  className,
  config = GLOBE_CONFIG,
}: {
  className?: string;
  config?: COBEOptions;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const pointerInteracting = useRef<{ x: number; y: number } | null>(null);
  const { resolvedTheme } = useTheme();

  const phiMotion = useMotionValue(0);
  const phiSpring = useSpring(phiMotion, {
    mass: 1,
    damping: 50,
    stiffness: 500,
  });

  const thetaMotion = useMotionValue(INITIAL_THETA);
  const thetaSpring = useSpring(thetaMotion, {
    mass: 1,
    damping: 50,
    stiffness: 500,
  });

  const globeConfig = useMemo(() => ({
    ...config,
    dark: resolvedTheme === "dark" ? 1 : 0,
    baseColor: (resolvedTheme === "dark" ? [0.28, 0.52, 0.95] : [0.85, 0.91, 1]) as [number, number, number],
    markerColor: (resolvedTheme === "dark" ? [1, 1, 1] : [29 / 255, 78 / 255, 216 / 255]) as [number, number, number],
    glowColor: (resolvedTheme === "dark" ? [0.15, 0.38, 0.92] : [0.65, 0.78, 1]) as [number, number, number],
  }), [config, resolvedTheme]);

  const updatePointerInteraction = (value: { x: number; y: number } | null) => {
    pointerInteracting.current = value;
  };

  const updateMovement = (clientX: number, clientY: number) => {
    const prev = pointerInteracting.current;
    if (!prev) return;
    const dx = clientX - prev.x;
    const dy = clientY - prev.y;
    pointerInteracting.current = { x: clientX, y: clientY };
    phiMotion.set(phiMotion.get() + dx * DRAG_SENSITIVITY);
    thetaMotion.set(clampTheta(thetaMotion.get() + dy * DRAG_SENSITIVITY));
  };

  useEffect(() => {
    let width = 0;
    let currentPhi = INITIAL_PHI;
    let currentTheta = INITIAL_THETA;
    let overlayAnimId = 0;
    const isDark = resolvedTheme === "dark";

    const onResize = () => {
      if (canvasRef.current) {
        width = canvasRef.current.offsetWidth;
      }
    };

    window.addEventListener("resize", onResize);
    onResize();

    const globe = createGlobe(canvasRef.current!, {
      ...globeConfig,
      width: width * 2,
      height: width * 2,
      onRender: (state) => {
        // Stay anchored on Sukoharjo until dragged horizontally or vertically.
        state.phi = INITIAL_PHI + phiSpring.get();
        state.theta = clampTheta(thetaSpring.get());
        state.width = width * 2;
        state.height = width * 2;
        currentPhi = state.phi;
        currentTheta = state.theta;
      },
    } as COBEOptions);

    setTimeout(() => (canvasRef.current!.style.opacity = "1"), 0);

    // Matches cobe's internal coordinate convention (lng=0 sits on +X axis).
    const toVec = (lat: number, lng: number) => {
      const latR = (lat * Math.PI) / 180;
      const lngR = (lng * Math.PI) / 180 - Math.PI;
      const cosLat = Math.cos(latR);
      return {
        x: -cosLat * Math.cos(lngR),
        y: Math.sin(latR),
        z: cosLat * Math.sin(lngR),
      };
    };

    // Matches cobe's shader rotation L(theta, phi) applied to the marker vector.
    const project = (p: { x: number; y: number; z: number }, phiRot: number, thetaRot: number) => {
      const cosP = Math.cos(phiRot);
      const sinP = Math.sin(phiRot);
      const cosT = Math.cos(thetaRot);
      const sinT = Math.sin(thetaRot);
      return {
        x: cosP * p.x + sinP * p.z,
        y: sinP * sinT * p.x + cosT * p.y - cosP * sinT * p.z,
        z: -sinP * cosT * p.x + sinT * p.y + cosP * cosT * p.z,
      };
    };

    const drawOverlay = () => {
      const overlay = overlayRef.current;
      if (!overlay || width === 0) {
        overlayAnimId = requestAnimationFrame(drawOverlay);
        return;
      }
      const ctx = overlay.getContext("2d");
      if (!ctx) return;

      const dpr = 2;
      const W = width;
      if (overlay.width !== W * dpr) {
        overlay.width = W * dpr;
        overlay.height = W * dpr;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, W);

      const cx = W / 2;
      const cy = W / 2;
      // Cobe's globe radius in screen space is sqrt(0.64) = 0.8 of the half-canvas.
      const radius = (W / 2) * 0.8;

      const pr = project(toVec(SUKOHARJO.lat, SUKOHARJO.lng), currentPhi, currentTheta);
      if (pr.z >= 0.05) {
        const sx = cx + pr.x * radius;
        const sy = cy - pr.y * radius;
        const zAlpha = Math.max(0.35, Math.min(1, pr.z + 0.35));

        ctx.globalAlpha = zAlpha;

        // Soft blue outer halo ring
        const glow = ctx.createRadialGradient(sx, sy, 2, sx, sy, 18);
        glow.addColorStop(0, isDark ? "rgba(96, 165, 250, 0.75)" : "rgba(29, 78, 216, 0.45)");
        glow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(sx, sy, 18, 0, Math.PI * 2);
        ctx.fill();

        // Crisp outer ring
        ctx.beginPath();
        ctx.arc(sx, sy, 8, 0, Math.PI * 2);
        ctx.strokeStyle = isDark ? "rgba(255, 255, 255, 0.9)" : "rgba(29, 78, 216, 0.9)";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // High-contrast core dot
        ctx.beginPath();
        ctx.arc(sx, sy, 4, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? "#ffffff" : "#1d4ed8";
        ctx.fill();

        // Compact location label
        const label = "Sukoharjo";
        ctx.font = "600 11px system-ui, -apple-system, sans-serif";
        const tw = ctx.measureText(label).width;
        const padX = 7;
        const boxW = tw + padX * 2;
        const boxH = 20;
        const bx = sx - boxW / 2;
        const by = sy - 14 - boxH;

        ctx.fillStyle = isDark ? "rgba(5, 8, 15, 0.88)" : "rgba(255, 255, 255, 0.92)";
        ctx.strokeStyle = isDark ? "rgba(96, 165, 250, 0.7)" : "rgba(29, 78, 216, 0.55)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(bx, by, boxW, boxH, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isDark ? "#f4f7fb" : "#0b1220";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, sx, by + boxH / 2 + 0.5);

        ctx.globalAlpha = 1;
      }

      overlayAnimId = requestAnimationFrame(drawOverlay);
    };

    overlayAnimId = requestAnimationFrame(drawOverlay);

    return () => {
      cancelAnimationFrame(overlayAnimId);
      globe.destroy();
      window.removeEventListener("resize", onResize);
    };
  }, [phiSpring, thetaSpring, globeConfig, resolvedTheme]);

  return (
    <div
      className={cn(
        "absolute inset-0 mt-8 mx-auto aspect-[1/1] w-full max-w-[450px]",
        className,
      )}
    >
      <canvas
        className={cn(
          "size-full cursor-grab active:cursor-grabbing touch-none opacity-0 transition-opacity duration-500 [contain:layout_paint_size]",
        )}
        ref={canvasRef}
        onPointerDown={(e) => {
          updatePointerInteraction({ x: e.clientX, y: e.clientY });
        }}
        onPointerUp={() => updatePointerInteraction(null)}
        onPointerOut={() => updatePointerInteraction(null)}
        onPointerCancel={() => updatePointerInteraction(null)}
        onPointerMove={(e) => updateMovement(e.clientX, e.clientY)}
        onTouchStart={(e) =>
          e.touches[0] &&
          updatePointerInteraction({
            x: e.touches[0].clientX,
            y: e.touches[0].clientY,
          })
        }
        onTouchEnd={() => updatePointerInteraction(null)}
        onTouchMove={(e) =>
          e.touches[0] &&
          updateMovement(e.touches[0].clientX, e.touches[0].clientY)
        }
      />
      <canvas
        ref={overlayRef}
        className="absolute inset-0 size-full pointer-events-none"
      />
    </div>
  );
}
