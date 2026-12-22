import type { CipherListView } from "@bitwarden/sdk-internal";
import type { ServerUrls } from "./server";

/** The addresses of the websites of a login, as they were typed. Other items have none. */
export function websitesOf(item: CipherListView): string[] {
  const uris = typeof item.type === "object" && "login" in item.type ? item.type.login.uris ?? [] : [];

  return uris.flatMap(({ uri }) => uri ?? []);
}

/**
 * Where the server has the icon of an item's first website.
 *
 * `undefined` when the item has no website on the internet, such as `androidapp://com.example` or `http://localhost`.
 */
export function iconUrl(urls: ServerUrls, item: CipherListView): string | undefined {
  const [website = ""] = websitesOf(item);
  const url = URL.parse(website.includes("://") ? website : `https://${website}`);

  if (url === null || !["http:", "https:"].includes(url.protocol) || !url.hostname.includes(".")) {
    return undefined;
  }

  return `${urls.icons}/${url.hostname}/icon.png`;
}
