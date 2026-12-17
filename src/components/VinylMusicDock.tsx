import { useEffect, useRef, useState } from "react";
import type { PortofolioTrackDTO } from "../types";
import { Disc3, Pause, Play, SkipForward, Volume2, VolumeX } from "lucide-react";

export function VinylMusicDock({ tracks }: { tracks: PortofolioTrackDTO[] }) {
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthCtxRef = useRef<AudioContext | null>(null);
  const synthTimerRef = useRef<number | null>(null);

  const active = tracks[idx] || { id: "default", title: "Homelab Ambient", artist: "AgentDudul", audio_url: "" };

  const stopSynth = () => {
    if (synthTimerRef.current !== null) {
      window.clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
    if (synthCtxRef.current) {
      void synthCtxRef.current.close();
      synthCtxRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopSynth();
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  useEffect(() => {
    stopSynth();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    if (!playing) return;

    if (active.audio_url) {
      const el = new Audio(active.audio_url);
      el.loop = true;
      el.muted = muted;
      audioRef.current = el;
      void el.play().catch(() => setPlaying(false));
      return;
    }

    // Gentle built-in Web Audio lo-fi ambient synth when no MP3 URL is set
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    synthCtxRef.current = ctx;

    const chords = [
      [220, 261.63, 329.63],
      [196, 246.94, 293.66],
      [174.61, 220, 261.63],
      [164.81, 196, 246.94],
    ];
    let step = 0;

    const playChord = () => {
      if (muted || ctx.state === "closed") return;
      const now = ctx.currentTime;
      const notes = chords[step % chords.length];
      step++;
      for (const freq of notes) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.03, now + 0.4);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 2.5);
      }
    };

    playChord();
    synthTimerRef.current = window.setInterval(playChord, 2600);
  }, [playing, idx, active.audio_url, muted]);

  const nextTrack = () => {
    if (tracks.length <= 1) return;
    setIdx((prev) => (prev + 1) % tracks.length);
  };

  return (
    <div
      className="pf-card"
      style={{
        position: "fixed",
        right: 16,
        bottom: 16,
        zIndex: 30,
        padding: "10px 14px",
        display: "flex",
        alignItems: "center",
        gap: 12,
        maxWidth: "calc(100vw - 32px)",
        boxShadow: "0 14px 35px rgba(0,0,0,0.35)",
      }}
    >
      <div
        className={playing ? "pf-vinyl-spin" : ""}
        style={{
          width: 38,
          height: 38,
          borderRadius: "50%",
          background: "radial-gradient(circle, var(--accent-2) 18%, #111827 22%, #1f2937 60%, #090d16 100%)",
          display: "grid",
          placeItems: "center",
          flexShrink: 0,
        }}
      >
        <Disc3 size={16} color="#fff" />
      </div>
      <div style={{ minWidth: 0, maxWidth: 160 }}>
        <div style={{ fontSize: 12.5, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {active.title}
        </div>
        <div style={{ fontSize: 11, color: "var(--muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {active.artist || "Ambient Dock"}
        </div>
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        <button type="button" className="pf-btn pf-btn-accent" style={{ padding: "7px 10px" }} onClick={() => setPlaying((p) => !p)} title={playing ? "Jeda" : "Putar"}>
          {playing ? <Pause size={14} /> : <Play size={14} />}
        </button>
        {tracks.length > 1 && (
          <button type="button" className="pf-btn" style={{ padding: "7px 9px" }} onClick={nextTrack} title="Lagu Berikutnya">
            <SkipForward size={14} />
          </button>
        )}
        <button type="button" className="pf-btn" style={{ padding: "7px 9px" }} onClick={() => setMuted((m) => !m)} title={muted ? "Suarakan" : "Bisukan"}>
          {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
        </button>
      </div>
    </div>
  );
}
