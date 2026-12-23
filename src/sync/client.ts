import { assertSafeBackendUrl } from "./config";
import { SyncSnapshot } from "./types";

export type FetchLike = typeof fetch;

export class SyncClient {
  constructor(
    private backendUrl: string,
    private syncKey: string,
    private fetchImpl: FetchLike = fetch
  ) {
    assertSafeBackendUrl(backendUrl);
  }

  private endpoint(pathname: string): string {
    return new URL(pathname, this.backendUrl.replace(/\/?$/, "/")).toString();
  }

  private async request(pathname: string, init: RequestInit = {}) {
    const response = await this.fetchImpl(this.endpoint(pathname), {
      ...init,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.syncKey}`,
        ...(init.headers || {}),
      },
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(body.error || `Sync request failed (${response.status})`);
    }
    return body;
  }

  async health(): Promise<boolean> {
    const response = await this.fetchImpl(this.endpoint("/health"));
    return response.ok;
  }

  async register(): Promise<{ accountId: string; syncKey: string }> {
    const response = await this.fetchImpl(this.endpoint("/v1/register"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(body.error || "Could not create a sync key");
    }
    return body;
  }

  async login(): Promise<{ accountId: string }> {
    const response = await this.fetchImpl(this.endpoint("/v1/login"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ syncKey: this.syncKey }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(body.error || "Invalid sync key");
    }
    return body;
  }

  pull(): Promise<SyncSnapshot> {
    return this.request("/v1/sync");
  }

  push(snapshot: SyncSnapshot): Promise<SyncSnapshot> {
    return this.request("/v1/sync", {
      method: "PUT",
      body: JSON.stringify(snapshot),
    });
  }
}
