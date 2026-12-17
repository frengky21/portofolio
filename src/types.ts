export type PortofolioBgPreset = "aurora_grid" | "starfield_mesh" | "topo_flow" | "minimal_clean";

export interface PortofolioSocialLinkDTO {
  label: string;
  url: string;
}

export interface PortofolioProfileDTO {
  full_name: string;
  headline: string;
  bio: string;
  location: string;
  availability_badge: string;
  nametag_role: string;
  nametag_code: string;
  bg_preset: PortofolioBgPreset;
  model_3d_url: string;
  avatar_url: string;
  social_links: PortofolioSocialLinkDTO[];
  updated_at: string;
}

export interface PortofolioJourneyDTO {
  id: string;
  kind: "life" | "work" | "education" | "achievement";
  title: string;
  organization: string;
  period_label: string;
  summary: string;
  tags: string[];
  is_featured: boolean;
  sort_order: number;
}

export interface PortofolioProjectDTO {
  id: string;
  slug: string;
  title: string;
  category: string;
  year_label: string;
  summary: string;
  tech_stack: string[];
  repo_url: string;
  live_url: string;
  cover_url: string;
  is_featured: boolean;
  sort_order: number;
}

export interface PortofolioSkillDTO {
  id: string;
  category: string;
  name: string;
  level_pct: number;
  sort_order: number;
}

export interface PortofolioTrackDTO {
  id: string;
  title: string;
  artist: string;
  audio_url: string;
  cover_url: string;
  sort_order: number;
}

export interface PortofolioPublicDTO {
  profile: PortofolioProfileDTO;
  journey: PortofolioJourneyDTO[];
  projects: PortofolioProjectDTO[];
  skills: PortofolioSkillDTO[];
  tracks: PortofolioTrackDTO[];
}

export interface PortofolioPulseDTO {
  status: string;
  node_label: string;
  uptime_sec: number;
  services_online: number;
  active_sites: number;
  checked_at: string;
}