import type { Cipher, EncString, OrganizationId, UnsignedSharedKey, UserId } from "@bitwarden/sdk-internal";
import type { ServerUrls } from "./server";
import { clientVersion } from "./sdk";

export interface Profile {
  id: UserId;

  /** The user key, wrapped with a key made from the master password. */
  key: EncString;

  organizations: { id: OrganizationId; key: UnsignedSharedKey }[];
}

export interface SyncResponse {
  profile: Profile;
  ciphers: Cipher[];
}

export interface TokenResponse {
  access_token: string;
  expires_in: number;
  refresh_token?: string;
}

export function fetchProfile(urls: ServerUrls, accessToken: string): Promise<Profile> {
  return request(`${urls.api}/accounts/profile`, { headers: { Authorization: `Bearer ${accessToken}` } });
}

export function fetchSync(urls: ServerUrls, accessToken: string): Promise<SyncResponse> {
  return request(`${urls.api}/sync?excludeDomains=true`, { headers: { Authorization: `Bearer ${accessToken}` } });
}

export function refreshToken(urls: ServerUrls, token: string): Promise<TokenResponse> {
  return request(`${urls.identity}/connect/token`, {
    method: "POST",
    body: new URLSearchParams({ grant_type: "refresh_token", client_id: "browser", refresh_token: token }),
  });
}

async function request<T>(url: string, init: RequestInit & { headers?: Record<string, string> }): Promise<T> {
  const response = await fetch(url, {
    ...init,
    cache: "no-store",
    credentials: "omit",
    headers: { ...init.headers, "Bitwarden-Client-Version": clientVersion },
  }).catch(() => {
    throw new Error(`${new URL(url).host} can't be reached.`);
  });

  if (response.status === 400 || response.status === 401) {
    throw new Error("The session has ended. Sign out and sign in again.");
  }

  if (!response.ok) {
    throw new Error(`${new URL(url).host} answered with an error (${response.status}).`);
  }

  return response.json();
}
