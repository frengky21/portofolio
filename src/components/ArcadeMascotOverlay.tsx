import { useEffect, useRef } from "react";

export type MascotMode = "ground" | "jetpack";

interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  hitFeature: boolean;
  targetEl: HTMLElement | null;
  life: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  life: number;
  maxLife: number;
  ring?: boolean;
}

interface Shell {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  life: number;
}

interface Popup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

const POP_WORDS = ["HIT!", "OPEN!", "NICE!", "BOOM!", "ZAP!"];

export function ArcadeMascotOverlay({
  enabled,
  mode,
  sfxEnabled,
}: {
  enabled: boolean;
  mode: MascotMode;
  sfxEnabled: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef<MascotMode>(mode);
  const sfxRef = useRef<boolean>(sfxEnabled);
  const audioCtxRef = useRef<AudioContext | null>(null);

  modeRef.current = mode;
  sfxRef.current = sfxEnabled;

  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = (canvas.width = window.innerWidth);
    let H = (canvas.height = window.innerHeight);

    const onResize = () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    // Procedural character state
    const char = {
      x: Math.min(180, W * 0.25),
      y: H - 36,
      vx: 0,
      vy: 0,
      facing: 1,
      aimAngle: -0.2,
      recoil: 0,
      muzzleFlash: 0,
      walkPhase: 0,
      idlePhase: 0,
      bandana: Array.from({ length: 4 }, () => ({ x: 180, y: H - 56 })),
    };

    const pointer = { x: W * 0.5, y: H * 0.45 };
    const bullets: Bullet[] = [];
    const particles: Particle[] = [];
    const shells: Shell[] = [];
    const popups: Popup[] = [];
    let popWordIdx = 0;

    const playRetroShot = () => {
      if (!sfxRef.current) return;
      try {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return;
        if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
          audioCtxRef.current = new Ctx();
        }
        const ac = audioCtxRef.current;
        if (ac.state === "suspended") void ac.resume();
        const now = ac.currentTime;
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.08);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(now);
        osc.stop(now + 0.09);
      } catch {
        // Ignore audio errors if blocked
      }
    };

    const spawnParticles = (x: number, y: number, isFeature: boolean) => {
      if (particles.length < 40) {
        particles.push({
          x,
          y,
          vx: 0,
          vy: 0,
          r: isFeature ? 8 : 5,
          color: isFeature ? "#14b8a6" : "#94a3b8",
          life: 1,
          maxLife: 1,
          ring: true,
        });
      }
      const count = isFeature ? 9 : 4;
      for (let i = 0; i < count && particles.length < 40; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const spd = (isFeature ? 2.4 : 1.4) + Math.random() * 2.5;
        particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: isFeature ? 2.6 : 1.8,
          color: i % 2 === 0 ? "#f59e0b" : "#14b8a6",
          life: 1,
          maxLife: 1,
        });
      }
      if (isFeature && popups.length < 8) {
        popups.push({
          x,
          y: y - 10,
          text: POP_WORDS[popWordIdx++ % POP_WORDS.length],
          color: "#f59e0b",
          life: 1,
        });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;

      const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
      const interactive = el?.closest("button, a, .pf-btn, .pf-card, .pf-badge") as HTMLElement | null;

      // Update aim immediately toward click
      const shoulderX = char.x;
      const shoulderY = char.y - 18;
      const dx = e.clientX - shoulderX;
      const dy = e.clientY - shoulderY;
      char.facing = dx >= 0 ? 1 : -1;
      char.aimAngle = Math.atan2(dy, dx);
      char.recoil = 7;
      char.muzzleFlash = 1;

      const barrelLen = 28;
      const mx = shoulderX + Math.cos(char.aimAngle) * barrelLen;
      const my = shoulderY + Math.sin(char.aimAngle) * barrelLen;

      if (bullets.length < 16) {
        const dist = Math.max(1, Math.hypot(e.clientX - mx, e.clientY - my));
        const speed = 26;
        bullets.push({
          x: mx,
          y: my,
          vx: ((e.clientX - mx) / dist) * speed,
          vy: ((e.clientY - my) / dist) * speed,
          tx: e.clientX,
          ty: e.clientY,
          hitFeature: Boolean(interactive),
          targetEl: interactive,
          life: Math.ceil(dist / speed) + 1,
        });
      }

      if (shells.length < 12) {
        shells.push({
          x: shoulderX + char.facing * 6,
          y: shoulderY - 2,
          vx: -char.facing * (1.5 + Math.random() * 1.8),
          vy: -(2.6 + Math.random() * 1.5),
          rot: 0,
          vrot: (Math.random() - 0.5) * 0.4,
          life: 45,
        });
      }

      playRetroShot();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    let raf = 0;

    const tick = () => {
      if (document.hidden) {
        raf = requestAnimationFrame(tick);
        return;
      }

      ctx.clearRect(0, 0, W, H);
      char.idlePhase += 0.08;
      char.recoil *= 0.72;
      char.muzzleFlash = Math.max(0, char.muzzleFlash - 0.22);

      // Movement physics
      const curMode = modeRef.current;
      if (curMode === "ground") {
        const groundY = H - 36;
        const dx = pointer.x - char.x;
        const deadzone = 92;
        if (Math.abs(dx) > deadzone) {
          const targetVx = Math.sign(dx) * Math.min(5.2, (Math.abs(dx) - deadzone) * 0.06);
          char.vx += (targetVx - char.vx) * 0.18;
        } else {
          char.vx *= 0.78;
        }
        char.x = Math.max(28, Math.min(W - 28, char.x + char.vx));
        char.y += (groundY - char.y) * 0.2;
        char.vy = 0;
      } else {
        // Jetpack free-roam follows pointer with offset
        const desiredX = pointer.x + (pointer.x > char.x ? -105 : 105);
        const desiredY = Math.max(64, Math.min(H - 42, pointer.y + 38));
        char.vx += ((desiredX - char.x) * 0.08 - char.vx) * 0.22;
        char.vy += ((desiredY - char.y) * 0.08 - char.vy) * 0.22;
        char.x = Math.max(28, Math.min(W - 28, char.x + char.vx));
        char.y = Math.max(54, Math.min(H - 32, char.y + char.vy));
      }

      const speedAbs = Math.abs(char.vx);
      if (speedAbs > 0.35 && curMode === "ground") {
        char.walkPhase += speedAbs * 0.12;
      }

      // Aim tracking
      const shoulderX = char.x;
      const shoulderY = char.y - 18;
      char.facing = pointer.x >= char.x ? 1 : -1;
      char.aimAngle = Math.atan2(pointer.y - shoulderY, pointer.x - shoulderX);

      // Bandana chain physics
      const headX = char.x - char.facing * 6;
      const headY = char.y - 31 + Math.sin(char.idlePhase) * 1.1;
      char.bandana[0].x = headX;
      char.bandana[0].y = headY;
      for (let i = 1; i < char.bandana.length; i++) {
        const prev = char.bandana[i - 1];
        const cur = char.bandana[i];
        const targetX = prev.x - char.facing * 6 - char.vx * 0.7;
        const targetY = prev.y + Math.sin(char.idlePhase + i) * 1.8;
        cur.x += (targetX - cur.x) * 0.45;
        cur.y += (targetY - cur.y) * 0.45;
      }

      // Draw Bandana
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(char.bandana[0].x, char.bandana[0].y);
      for (let i = 1; i < char.bandana.length; i++) {
        ctx.lineTo(char.bandana[i].x, char.bandana[i].y);
      }
      ctx.stroke();

      // Draw Character Rig (Chibi Tactical Commando)
      ctx.save();
      ctx.translate(char.x, char.y);
      if (curMode === "jetpack") {
        ctx.rotate(Math.max(-0.22, Math.min(0.22, char.vx * 0.035)));
      }
      const bob = curMode === "ground" ? (speedAbs > 0.4 ? Math.abs(Math.sin(char.walkPhase)) * -3 : Math.sin(char.idlePhase) * 1.3) : Math.sin(char.idlePhase * 1.4) * 3;

      // Jetpack thruster flames
      if (curMode === "jetpack") {
        ctx.fillStyle = "#334155";
        ctx.fillRect(-char.facing * 11 - 4, -24 + bob, 8, 16);
        const flameH = 9 + Math.random() * 8;
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath();
        ctx.moveTo(-char.facing * 11 - 3, -8 + bob);
        ctx.lineTo(-char.facing * 11 + 3, -8 + bob);
        ctx.lineTo(-char.facing * 11, -8 + bob + flameH);
        ctx.closePath();
        ctx.fill();
      }

      // Legs (procedural sinusoidal cycle)
      const legSwing = curMode === "ground" && speedAbs > 0.4 ? Math.sin(char.walkPhase) * 7 : 0;
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-4, -8 + bob);
      ctx.lineTo(-4 - legSwing, 4);
      ctx.moveTo(4, -8 + bob);
      ctx.lineTo(4 + legSwing, 4);
      ctx.stroke();

      // Boots
      ctx.fillStyle = "#0f766e";
      ctx.fillRect(-7 - legSwing, 2, 7, 4);
      ctx.fillRect(1 + legSwing, 2, 7, 4);

      // Torso (tactical vest)
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = "#14b8a6";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-9, -24 + bob, 18, 17, 5);
      ctx.fill();
      ctx.stroke();

      // Head + Helmet + Glowing Visor
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(0, -31 + bob, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8.5, -33 + bob);
      ctx.lineTo(8.5, -33 + bob);
      ctx.stroke();

      // Glowing Visor facing target
      ctx.fillStyle = "#14b8a6";
      ctx.fillRect(char.facing > 0 ? 2 : -8, -32 + bob, 6, 3.5);
      ctx.restore();

      // Draw Gun & Arm (360-degree atan2 tracking + recoil)
      ctx.save();
      ctx.translate(shoulderX, shoulderY + bob);
      ctx.rotate(char.aimAngle);
      if (char.facing < 0) {
        ctx.scale(1, -1);
      }
      const rx = -char.recoil;
      ctx.fillStyle = "#334155";
      ctx.fillRect(rx + 2, -3.5, 22, 6);
      ctx.fillStyle = "#14b8a6";
      ctx.fillRect(rx + 18, -2.5, 8, 4);
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(rx + 7, 2.5, 5, 5);

      if (char.muzzleFlash > 0.1) {
        ctx.fillStyle = `rgba(245, 158, 11, ${char.muzzleFlash})`;
        ctx.beginPath();
        ctx.arc(rx + 29, -0.5, 7 * char.muzzleFlash, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Update & draw shells
      for (let i = shells.length - 1; i >= 0; i--) {
        const s = shells[i];
        s.vy += 0.28;
        s.x += s.vx;
        s.y += s.vy;
        s.rot += s.vrot;
        s.life--;
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.fillStyle = "#f59e0b";
        ctx.fillRect(-2.5, -1, 5, 2);
        ctx.restore();
        if (s.life <= 0 || s.y > H + 10) shells.splice(i, 1);
      }

      // Update & draw bullets
      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.x += b.vx;
        b.y += b.vy;
        b.life--;

        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - b.vx * 0.7, b.y - b.vy * 0.7);
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(b.x, b.y, 2.5, 0, Math.PI * 2);
        ctx.fill();

        if (b.life <= 0) {
          spawnParticles(b.tx, b.ty, b.hitFeature);
          if (b.hitFeature && b.targetEl) {
            const el = b.targetEl;
            el.classList.remove("pf-shot-hit");
            void el.offsetWidth;
            el.classList.add("pf-shot-hit");
            window.setTimeout(() => el.classList.remove("pf-shot-hit"), 320);
          }
          bullets.splice(i, 1);
        }
      }

      // Update & draw particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= 0.055;
        if (p.ring) {
          p.r += 2.2;
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.1;
          ctx.fillStyle = p.color;
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        if (p.life <= 0) particles.splice(i, 1);
      }

      // Update & draw popups
      for (let i = popups.length - 1; i >= 0; i--) {
        const pop = popups[i];
        pop.y -= 1.1;
        pop.life -= 0.032;
        ctx.save();
        ctx.globalAlpha = Math.max(0, pop.life);
        ctx.font = "900 13px ui-monospace, monospace";
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x + 8, pop.y);
        ctx.restore();
        if (pop.life <= 0) popups.splice(i, 1);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      if (raf) cancelAnimationFrame(raf);
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        void audioCtxRef.current.close();
      }
    };
  }, [enabled]);

  if (!enabled) return null;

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
        zIndex: 25,
      }}
    />
  );
}
