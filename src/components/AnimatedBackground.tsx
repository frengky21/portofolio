import { useEffect, useRef } from "react";
import type { PortofolioBgPreset } from "../types";

export function AnimatedBackground({ preset }: { preset: PortofolioBgPreset }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (preset === "minimal_clean") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    const stars = Array.from({ length: 55 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: 1 + Math.random() * 1.8,
    }));

    let tick = 0;
    const render = () => {
      tick += 0.015;
      ctx.clearRect(0, 0, w, h);

      if (preset === "aurora_grid") {
        const g1 = ctx.createRadialGradient(w * (0.3 + Math.sin(tick) * 0.08), h * 0.2, 20, w * 0.3, h * 0.2, w * 0.5);
        g1.addColorStop(0, "rgba(20, 184, 166, 0.18)");
        g1.addColorStop(1, "transparent");
        ctx.fillStyle = g1;
        ctx.fillRect(0, 0, w, h);

        const g2 = ctx.createRadialGradient(w * (0.75 + Math.cos(tick * 0.8) * 0.08), h * 0.7, 20, w * 0.75, h * 0.7, w * 0.45);
        g2.addColorStop(0, "rgba(245, 158, 11, 0.12)");
        g2.addColorStop(1, "transparent");
        ctx.fillStyle = g2;
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
        ctx.lineWidth = 1;
        const step = 52;
        for (let x = 0; x < w; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        for (let y = 0; y < h; y += step) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
      } else if (preset === "starfield_mesh") {
        ctx.fillStyle = "rgba(20, 184, 166, 0.55)";
        for (const s of stars) {
          if (!reduced) {
            s.x = (s.x + s.vx + w) % w;
            s.y = (s.y + s.vy + h) % h;
          }
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = "rgba(20, 184, 166, 0.10)";
        for (let i = 0; i < stars.length; i++) {
          for (let j = i + 1; j < stars.length; j++) {
            const dx = stars[i].x - stars[j].x;
            const dy = stars[i].y - stars[j].y;
            if (dx * dx + dy * dy < 15000) {
              ctx.beginPath();
              ctx.moveTo(stars[i].x, stars[i].y);
              ctx.lineTo(stars[j].x, stars[j].y);
              ctx.stroke();
            }
          }
        }
      } else if (preset === "topo_flow") {
        ctx.strokeStyle = "rgba(20, 184, 166, 0.14)";
        ctx.lineWidth = 1.2;
        for (let row = 0; row < 10; row++) {
          ctx.beginPath();
          const baseY = (h / 10) * row + 30;
          for (let x = 0; x <= w; x += 28) {
            const y = baseY + Math.sin(x * 0.008 + tick + row * 0.6) * 24;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }

      if (!reduced) raf = requestAnimationFrame(render);
    };

    render();
    return () => {
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [preset]);

  if (preset === "minimal_clean") return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 0,
      }}
    />
  );
}
