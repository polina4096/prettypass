import type { CipherListView } from "@bitwarden/sdk-internal";

/** The items that have every word of the query in their name, their subtitle or the address of a website. */
export function searchItems(items: CipherListView[], query: string): CipherListView[] {
  const words = query.toLowerCase().split(/\s+/).filter(word => word !== "");

  return items.filter((item) => {
    const websites = typeof item.type === "object" && "login" in item.type ? item.type.login.uris ?? [] : [];
    const text = [item.name, item.subtitle, ...websites.map(({ uri }) => uri)].join("\n").toLowerCase();

    return words.every(word => text.includes(word));
  });
}
