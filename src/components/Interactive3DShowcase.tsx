import { PointerEvent, useEffect, useRef } from "react";
import { Box, ExternalLink } from "lucide-react";

const VERTS: [number, number, number][] = [
  [0, 1.35, 0],
  [1.1, 0, 0],
  [0, 0, 1.1],
  [-1.1, 0, 0],
  [0, 0, -1.1],
  [0, -1.35, 0],
];

const EDGES: [number, number][] = [
  [0, 1], [0, 2], [0, 3], [0, 4],
  [5, 1], [5, 2], [5, 3], [5, 4],
  [1, 2], [2, 3], [3, 4], [4, 1],
];

export function Interactive3DShowcase({ modelUrl }: { modelUrl?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rotRef = useRef({ rx: 0.4, ry: 0.6, vx: 0, vy: 0.014 });
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 240;
    const H = 190;
    canvas.width = W;
    canvas.height = H;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;

    const render = () => {
      if (!dragRef.current.active && !reduced) {
        rotRef.current.ry += rotRef.current.vy;
        rotRef.current.rx += rotRef.current.vx;
        rotRef.current.vx *= 0.94;
      }

      const { rx, ry } = rotRef.current;
      const cx = Math.cos(rx), sx = Math.sin(rx);
      const cy = Math.cos(ry), sy = Math.sin(ry);

      const proj = VERTS.map(([x, y, z]) => {
        const x1 = x * cy - z * sy;
        const z1 = x * sy + z * cy;
        const y2 = y * cx - z1 * sx;
        const z2 = y * sx + z1 * cx;
        const scale = 210 / (3.8 + z2);
        return [W / 2 + x1 * scale, H / 2 - y2 * scale] as [number, number];
      });

      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = "#14b8a6";
      ctx.lineWidth = 1.8;
      for (const [a, b] of EDGES) {
        ctx.beginPath();
        ctx.moveTo(proj[a][0], proj[a][1]);
        ctx.lineTo(proj[b][0], proj[b][1]);
        ctx.stroke();
      }
      ctx.fillStyle = "#f59e0b";
      for (const [px, py] of proj) {
        ctx.beginPath();
        ctx.arc(px, py, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduced) raf = requestAnimationFrame(render);
    };

    render();
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
  };

  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    rotRef.current.ry += dx * 0.014;
    rotRef.current.rx += dy * 0.014;
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
  };

  const onUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div className="pf-card" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", width: "100%", alignItems: "center" }}>
        <span style={{ fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>
          <Box size={14} color="var(--accent)" /> Objek 3D Interaktif
        </span>
        <span style={{ fontSize: 11, color: "var(--muted)" }}>Seret untuk putar</span>
      </div>
      <canvas
        ref={canvasRef}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        style={{ width: 240, height: 190, cursor: "grab", touchAction: "none" }}
      />
      {modelUrl && (
        <a href={modelUrl} target="_blank" rel="noopener noreferrer" className="pf-btn" style={{ fontSize: 11.5 }}>
          <ExternalLink size={12} /> Unduh / Lihat Model .GLB Kustom
        </a>
      )}
    </div>
  );
}
