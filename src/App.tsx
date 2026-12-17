import { useEffect, useState } from "react";
import { AgentDudulApiClient } from "./api";
import type {
  PortofolioPublicDTO,
  PortofolioPulseDTO,
} from "./types";
import {
  Award,
  Briefcase,
  Code2,
  Compass,
  ExternalLink,
  Footprints,
  Gamepad2,
  GitBranch,
  GraduationCap,
  MapPin,
  Moon,
  Rocket,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import { AnimatedBackground } from "./components/AnimatedBackground";
import { ParticleLogo } from "./components/ParticleLogo";
import { DraggableNametag } from "./components/DraggableNametag";
import { Interactive3DShowcase } from "./components/Interactive3DShowcase";
import { VinylMusicDock } from "./components/VinylMusicDock";
import { InteractiveTerminal } from "./components/InteractiveTerminal";
import { ArcadeMascotOverlay, MascotMode } from "./components/ArcadeMascotOverlay";

const api = new AgentDudulApiClient();

function journeyIcon(kind: string) {
  if (kind === "work") return <Briefcase size={14} />;
  if (kind === "education") return <GraduationCap size={14} />;
  if (kind === "achievement") return <Award size={14} />;
  return <Compass size={14} />;
}

export function App() {
  const [data, setData] = useState<PortofolioPublicDTO | null>(null);
  const [pulse, setPulse] = useState<PortofolioPulseDTO | null>(null);
  const [err, setErr] = useState("");
  const [theme, setTheme] = useState<"dark" | "light">(() =>
    localStorage.getItem("pf_theme") === "light" ? "light" : "dark"
  );
  const [mascotEnabled, setMascotEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem("pf_mascot_on");
    if (saved !== null) return saved === "1";
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  const [mascotMode, setMascotMode] = useState<MascotMode>(() =>
    localStorage.getItem("pf_mascot_mode") === "jetpack" ? "jetpack" : "ground"
  );
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(
    () => localStorage.getItem("pf_mascot_sfx") === "1"
  );

  useEffect(() => {
    localStorage.setItem("pf_mascot_on", mascotEnabled ? "1" : "0");
  }, [mascotEnabled]);

  useEffect(() => {
    localStorage.setItem("pf_mascot_mode", mascotMode);
  }, [mascotMode]);

  useEffect(() => {
    localStorage.setItem("pf_mascot_sfx", sfxEnabled ? "1" : "0");
  }, [sfxEnabled]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("pf_theme", theme);
  }, [theme]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [pub, pls] = await Promise.all([
          api.getPortofolioPublic(),
          api.getPortofolioPulse().catch(() => null),
        ]);
        if (!active) return;
        setData(pub);
        setPulse(pls);
      } catch {
        // Dual-Mode Fallback (G-6): muat snapshot statis lokal bila API tidak tersedia
        try {
          const resp = await fetch("./portfolio-snapshot.json");
          if (!resp.ok) throw new Error("Snapshot statis tidak tersedia.");
          const snap = (await resp.json()) as PortofolioPublicDTO;
          if (!active) return;
          setData(snap);
          setPulse({
            status: "standalone",
            node_label: "Static Showcase Mode",
            uptime_sec: 0,
            services_online: 1,
            active_sites: 1,
            checked_at: new Date().toISOString(),
          });
        } catch (e) {
          if (!active) return;
          setErr(e instanceof Error ? e.message : "Gagal memuat data portofolio.");
        }
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  if (err) {
    return (
      <div className="pf-container">
        <div className="pf-card" style={{ textAlign: "center", padding: 36 }}>
          <h2>Portofolio Sedang Tidak Dapat Dimuat</h2>
          <p style={{ color: "var(--muted)" }}>{err}</p>
          <button type="button" className="pf-btn pf-btn-accent" onClick={() => window.location.reload()}>
            Muat Ulang
          </button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="pf-container" style={{ display: "grid", gap: 18 }}>
        <div className="skeleton" style={{ height: 64, borderRadius: 16 }} />
        <div className="skeleton" style={{ height: 280, borderRadius: 18 }} />
        <div className="skeleton" style={{ height: 200, borderRadius: 18 }} />
      </div>
    );
  }

  const { profile, journey, projects, skills, tracks } = data;

  return (
    <>
      <AnimatedBackground preset={profile.bg_preset} />

      <main className="pf-container" style={{ display: "grid", gap: 22 }}>
        {/* Top Bar */}
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <ParticleLogo label="AD" />
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            {profile.availability_badge && (
              <span className="pf-badge">
                <Sparkles size={13} /> {profile.availability_badge}
              </span>
            )}
            <button
              type="button"
              className={mascotEnabled ? "pf-btn pf-btn-accent" : "pf-btn"}
              onClick={() => setMascotEnabled((v) => !v)}
              title="Aktifkan/Matikan Karakter Arcade"
            >
              <Gamepad2 size={15} /> {mascotEnabled ? "Mascot ON" : "Mascot OFF"}
            </button>
            {mascotEnabled && (
              <>
                <button
                  type="button"
                  className="pf-btn"
                  onClick={() => setMascotMode((m) => (m === "ground" ? "jetpack" : "ground"))}
                  title="Ganti Mode Gerak: Ground Runner vs Jetpack Free-Roam"
                >
                  {mascotMode === "ground" ? <Footprints size={14} /> : <Rocket size={14} />}
                  {mascotMode === "ground" ? "Runner" : "Jetpack"}
                </button>
                <button
                  type="button"
                  className="pf-btn"
                  onClick={() => setSfxEnabled((s) => !s)}
                  title="Suara Tembakan Retro"
                >
                  {sfxEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                  {sfxEnabled ? "SFX On" : "Mute"}
                </button>
              </>
            )}
            <button
              type="button"
              className="pf-btn"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              title="Ganti tema Light / Dark"
            >
              {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
              {theme === "dark" ? "Terang" : "Gelap"}
            </button>
          </div>
        </header>

        {/* Hero Section with Draggable Nametag & 3D Showcase */}
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 18, alignItems: "center" }}>
          <div className="pf-card" style={{ display: "grid", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--muted)" }}>
              <MapPin size={14} color="var(--accent)" /> {profile.location || "Indonesia"}
            </div>
            <h1 style={{ margin: 0, fontSize: "clamp(1.7rem, 3.2vw, 2.5rem)", lineHeight: 1.15 }}>
              {profile.full_name}
            </h1>
            <div style={{ fontSize: 16, fontWeight: 700, color: "var(--accent)" }}>{profile.headline}</div>
            <p style={{ margin: 0, color: "var(--muted)", fontSize: 14.5 }}>{profile.bio}</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", paddingTop: 4 }}>
              {(profile.social_links || []).map((sl) => (
                <a key={sl.label} href={sl.url} target="_blank" rel="noopener noreferrer" className="pf-btn">
                  <ExternalLink size={13} /> {sl.label}
                </a>
              ))}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 14, alignItems: "start" }}>
            <DraggableNametag
              name={profile.full_name}
              role={profile.nametag_role}
              code={profile.nametag_code}
              location={profile.location}
            />
            <Interactive3DShowcase modelUrl={profile.model_3d_url} />
          </div>
        </section>

        {/* Horizontal Life & Engineering Journey Timeline */}
        <section style={{ display: "grid", gap: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ margin: 0, fontSize: 20 }}>Perjalanan Hidup &amp; Rekam Jejak</h2>
            <span style={{ fontSize: 12, color: "var(--muted)" }}>Geser horizontal â†’</span>
          </div>
          <div className="pf-timeline-scroll">
            {journey.map((j) => (
              <article key={j.id} className="pf-card pf-timeline-card" style={{ display: "grid", gap: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                  <span className="pf-badge" style={{ fontSize: 11 }}>
                    {journeyIcon(j.kind)} {j.kind.toUpperCase()}
                  </span>
                  <span style={{ fontSize: 11.5, color: "var(--muted)" }}>{j.period_label}</span>
                </div>
                <h3 style={{ margin: 0, fontSize: 15.5 }}>{j.title}</h3>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--accent-2)" }}>{j.organization}</div>
                <p style={{ margin: 0, fontSize: 13, color: "var(--muted)" }}>{j.summary}</p>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {(j.tags || []).map((t) => (
                    <span key={t} style={{ fontSize: 11, padding: "2px 8px", borderRadius: 8, border: "1px solid var(--border)" }}>
                      {t}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Projects Showcase */}
        <section style={{ display: "grid", gap: 10 }}>
          <h2 style={{ margin: 0, fontSize: 20, display: "flex", alignItems: "center", gap: 8 }}>
            <Code2 size={19} color="var(--accent)" /> Rekam Karya &amp; Proyek
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: 14 }}>
            {projects.map((p) => (
              <article key={p.id} className="pf-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}>
                <div style={{ display: "grid", gap: 8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span className="pf-badge" style={{ fontSize: 11 }}>{p.category}</span>
                    <span style={{ fontSize: 12, color: "var(--muted)" }}>{p.year_label}</span>
                  </div>
                  <h3 style={{ margin: 0, fontSize: 17 }}>{p.title}</h3>
                  <p style={{ margin: 0, fontSize: 13.5, color: "var(--muted)" }}>{p.summary}</p>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {(p.tech_stack || []).map((t) => (
                      <span key={t} style={{ fontSize: 11, padding: "2px 8px", borderRadius: 8, border: "1px solid var(--border)" }}>
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {p.repo_url && (
                    <a href={p.repo_url} target="_blank" rel="noopener noreferrer" className="pf-btn">
                      <GitBranch size={13} /> Repo
                    </a>
                  )}
                  {p.live_url && (
                    <a href={p.live_url} target="_blank" rel="noopener noreferrer" className="pf-btn pf-btn-accent">
                      <ExternalLink size={13} /> Buka Live
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Skills + Interactive Terminal */}
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
          <div className="pf-card" style={{ display: "grid", gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 18 }}>Keahlian Teknis</h2>
            <div style={{ display: "grid", gap: 10 }}>
              {skills.map((s) => (
                <div key={s.id}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 4 }}>
                    <span><strong>{s.name}</strong> <span style={{ color: "var(--muted)" }}>({s.category})</span></span>
                    <span>{s.level_pct}%</span>
                  </div>
                  <div style={{ height: 7, borderRadius: 99, background: "var(--border)", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${s.level_pct}%`, background: "linear-gradient(90deg, var(--accent), var(--accent-2))", borderRadius: 99 }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <InteractiveTerminal data={data} pulse={pulse} />
        </section>
      </main>

      <VinylMusicDock tracks={tracks} />
      <ArcadeMascotOverlay enabled={mascotEnabled} mode={mascotMode} sfxEnabled={sfxEnabled} />
    </>
  );
}
