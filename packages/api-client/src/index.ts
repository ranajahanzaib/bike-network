import {
  ODConnection,
  ResearchFinding,
  Station,
} from "@bike-network/shared-types";

export class BikeNetworkClient {
  private baseUrl: string;

  constructor(baseUrl: string = "http://127.0.0.1:8000") {
    this.baseUrl = baseUrl;
  }

  async getHealth() {
    const res = await fetch(`${this.baseUrl}/health`);
    return res.json();
  }

  async getOverview() {
    const res = await fetch(`${this.baseUrl}/api/v1/overview`);
    return res.json();
  }

  async getStations(): Promise<Station[]> {
    const res = await fetch(`${this.baseUrl}/api/v1/stations`);
    return res.json();
  }

  async getFlows(
    topK: number = 100,
  ): Promise<{ connections: ODConnection[]; total_trips: number }> {
    const res = await fetch(`${this.baseUrl}/api/v1/flows?top_k=${topK}`);
    return res.json();
  }

  async getResearchFindings(): Promise<ResearchFinding[]> {
    const res = await fetch(`${this.baseUrl}/api/v1/research/findings`);
    const data = await res.json();
    return data.findings || [];
  }
}
