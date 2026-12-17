import { FormEvent, useState } from "react";
import type { PortofolioPublicDTO, PortofolioPulseDTO } from "../types";
import { Activity, Terminal } from "lucide-react";

export function InteractiveTerminal({
  data,
  pulse,
}: {
  data: PortofolioPublicDTO;
  pulse: PortofolioPulseDTO | null;
}) {
  const [cmd, setCmd] = useState("");
  const [lines, setLines] = useState<string[]>([
    "Selamat datang di Terminal Interaktif AgentDudul. Ketik 'help' untuk daftar perintah.",
  ]);

  const runCmd = (e: FormEvent) => {
    e.preventDefault();
    const raw = cmd.trim().toLowerCase();
    if (!raw) return;
    setCmd("");

    if (raw === "clear") {
      setLines([]);
      return;
    }

    const out: string[] = [`dudul@homelab:~$ ${raw}`];
    switch (raw) {
      case "help":
        out.push("Perintah tersedia: help, about, journey, projects, skills, pulse, clear");
        break;
      case "about":
        out.push(`${data.profile.full_name} â€” ${data.profile.headline}`);
        out.push(`Lokasi: ${data.profile.location} | ${data.profile.availability_badge}`);
        break;
      case "journey":
        data.journey.slice(0, 5).forEach((j) => out.push(`â€¢ [${j.period_label}] ${j.title} @ ${j.organization}`));
        break;
      case "projects":
        data.projects.slice(0, 5).forEach((p) => out.push(`â€¢ ${p.title} (${p.category}, ${p.year_label})`));
        break;
      case "skills":
        data.skills.slice(0, 6).forEach((s) => out.push(`â€¢ ${s.name}: ${s.level_pct}%`));
        break;
      case "pulse":
        out.push(
          pulse
            ? `Node: ${pulse.node_label} | Status: ${pulse.status.toUpperCase()} | Layanan Aktif: ${pulse.active_sites} | Uptime: ${pulse.uptime_sec}s`
            : "Homelab pulse sedang dimuat..."
        );
        break;
      default:
        out.push(`Perintah '${raw}' tidak dikenali. Ketik 'help'.`);
    }
    setLines((prev) => [...prev.slice(-14), ...out]);
  };

  return (
    <div className="pf-card" style={{ display: "grid", gap: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <span style={{ fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center", gap: 7 }}>
          <Terminal size={15} color="var(--accent)" /> Terminal Interaktif (`dudul@homelab`)
        </span>
        {pulse && (
          <span className="pf-badge" style={{ fontSize: 11.5 }}>
            <Activity size={12} /> {pulse.node_label}: {pulse.status.toUpperCase()} Â· {pulse.active_sites} situs aktif
          </span>
        )}
      </div>

      <div
        style={{
          background: "#040812",
          color: "#a7f3d0",
          borderRadius: 12,
          padding: 12,
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          fontSize: 12.5,
          minHeight: 135,
          maxHeight: 200,
          overflowY: "auto",
        }}
      >
        {lines.map((l, i) => (
          <div key={i} style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{l}</div>
        ))}
      </div>

      <form onSubmit={runCmd} style={{ display: "flex", gap: 8 }}>
        <input
          value={cmd}
          onChange={(e) => setCmd(e.target.value)}
          placeholder="Ketik perintah (help, about, projects, skills, pulse)..."
          style={{
            flex: 1,
            padding: "9px 12px",
            borderRadius: 10,
            border: "1px solid var(--border)",
            background: "var(--bg)",
            color: "var(--text)",
            fontFamily: "ui-monospace, monospace",
            fontSize: 12.5,
          }}
        />
        <button type="submit" className="pf-btn pf-btn-accent">Jalankan</button>
      </form>
    </div>
  );
}
