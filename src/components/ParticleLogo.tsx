import { useEffect, useRef } from "react";

interface Dot {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
}

export function ParticleLogo({ label = "AD" }: { label?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 220;
    const H = 96;
    canvas.width = W;
    canvas.height = H;

    // Sample pixels from offscreen text
    const off = document.createElement("canvas");
    off.width = W;
    off.height = H;
    const octx = off.getContext("2d");
    if (!octx) return;

    octx.fillStyle = "#ffffff";
    octx.font = "900 62px ui-sans-serif, system-ui, sans-serif";
    octx.textAlign = "center";
    octx.textBaseline = "middle";
    octx.fillText(label.slice(0, 4), W / 2, H / 2 + 2);

    const img = octx.getImageData(0, 0, W, H).data;
    const dots: Dot[] = [];
    for (let y = 0; y < H; y += 5) {
      for (let x = 0; x < W; x += 5) {
        const alpha = img[(y * W + x) * 4 + 3];
        if (alpha > 120) {
          dots.push({
            ox: x,
            oy: y,
            x,
            y,
            vx: 0,
            vy: 0,
            color: x < W / 2 ? "#14b8a6" : "#f59e0b",
          });
        }
      }
    }

    const pointer = { x: -999, y: -999 };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * W;
      pointer.y = ((clientY - rect.top) / rect.height) * H;
    };

    const onMove = (e: PointerEvent) => updatePointer(e.clientX, e.clientY);
    const onLeave = () => {
      pointer.x = -999;
      pointer.y = -999;
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    const render = () => {
      ctx.clearRect(0, 0, W, H);
      for (const d of dots) {
        if (!reduced) {
          const dx = d.x - pointer.x;
          const dy = d.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 1100 && distSq > 0.1) {
            const force = (1100 - distSq) / 1100;
            d.vx += (dx / Math.sqrt(distSq)) * force * 3.2;
            d.vy += (dy / Math.sqrt(distSq)) * force * 3.2;
          }
          d.vx += (d.ox - d.x) * 0.12;
          d.vy += (d.oy - d.y) * 0.12;
          d.vx *= 0.8;
          d.vy *= 0.8;
          d.x += d.vx;
          d.y += d.vy;
        }
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 1.85, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduced) raf = requestAnimationFrame(render);
    };

    render();
    return () => {
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [label]);

  return (
    <canvas
      ref={canvasRef}
      title="Sentuh atau arahkan kursor pada logo partikel"
      style={{ width: 220, height: 96, touchAction: "none", cursor: "crosshair" }}
    />
  );
}
