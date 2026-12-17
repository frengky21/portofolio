/// <reference types="vite/client" />
import type { PortofolioPublicDTO, PortofolioPulseDTO } from "./types";

const BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || "";

export class AgentDudulApiClient {
  public async getPortofolioPublic(): Promise<PortofolioPublicDTO> {
    if (!BASE) {
      throw new Error("Standalone mode: menggunakan snapshot statis.");
    }
    const res = await fetch(`${BASE}/api/v1/portofolio/public`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const env = (await res.json()) as { data: PortofolioPublicDTO };
    return env.data;
  }

  public async getPortofolioPulse(): Promise<PortofolioPulseDTO> {
    if (!BASE) {
      throw new Error("Standalone mode");
    }
    const res = await fetch(`${BASE}/api/v1/portofolio/pulse`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const env = (await res.json()) as { data: PortofolioPulseDTO };
    return env.data;
  }
}