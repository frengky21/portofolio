import { PointerEvent, useRef, useState } from "react";
import { GripVertical, ShieldCheck } from "lucide-react";

export function DraggableNametag({
  name,
  role,
  code,
  location,
}: {
  name: string;
  role: string;
  code: string;
  location: string;
}) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const startRef = useRef({ x: 0, y: 0 });

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    startRef.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const nx = Math.max(-70, Math.min(70, e.clientX - startRef.current.x));
    const ny = Math.max(-45, Math.min(85, e.clientY - startRef.current.y));
    setOffset({ x: nx, y: ny });
  };

  const onUp = () => {
    setDragging(false);
    setOffset({ x: 0, y: 0 });
  };

  const tilt = offset.x * 0.18;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", userSelect: "none" }}>
      {/* Lanyard Strap */}
      <div
        style={{
          width: 4,
          height: Math.max(18, 28 + offset.y * 0.5),
          background: "linear-gradient(180deg, var(--accent), var(--accent-2))",
          borderRadius: 99,
          transition: dragging ? "none" : "height 380ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      />
      <div
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        title="Tarik nametag!"
        className="pf-card"
        style={{
          width: 240,
          padding: 16,
          cursor: dragging ? "grabbing" : "grab",
          touchAction: "none",
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0) rotate(${tilt}deg)`,
          transition: dragging ? "none" : "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
          boxShadow: "0 18px 40px rgba(0, 0, 0, 0.28)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <span className="pf-badge" style={{ fontSize: 10.5 }}>
            <ShieldCheck size={12} /> {code || "AD-2026"}
          </span>
          <GripVertical size={15} color="var(--muted)" />
        </div>
        <div style={{ fontSize: 16, fontWeight: 800 }}>{name}</div>
        <div style={{ fontSize: 12, color: "var(--accent)", fontWeight: 700, marginTop: 2 }}>
          {role || "FULLSTACK & HOMELAB"}
        </div>
        <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 8 }}>
          {location || "Bali, Indonesia"} Â· Tarik untuk uji fisika
        </div>
      </div>
    </div>
  );
}
