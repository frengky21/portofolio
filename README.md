# Portofolio — Risky (AgentDudul)

Showcase publik **Kinetic Engineering Journal** untuk perjalanan hidup, rekam karya, dan eksperimen jaringan/homelab.

- **Live Production**: https://portofolio.agentdudul.my.id
- **Arsitektur Dual-Mode**: Terhubung ke backend Go (`agentdudul-platform`) saat dijalankan bersama Control Plane, dan otomatis beralih ke `public/portfolio-snapshot.json` saat di-host secara mandiri (GitHub Pages / Vercel).
- **Fitur Interaktif**:
  - Logo Partikel Sentuh (Canvas 2D)
  - Nametag Fisika Tarik (Pointer Events)
  - Objek 3D Interaktif & 4 Preset Latar Animasi
  - Vinyl Music Dock (Web Audio Ambient Synth / Audio Kustom)
  - Terminal Interaktif (`dudul@homelab:~$`)

## Menjalankan Lokal
```bash
npm install
npm run dev
npm run build
```