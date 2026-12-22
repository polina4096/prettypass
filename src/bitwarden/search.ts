import type { CipherListView } from "@bitwarden/sdk-internal";
import { websitesOf } from "./websites";

/** The items that have every word of the query in their name, their subtitle or the address of a website. */
export function searchItems(items: CipherListView[], query: string): CipherListView[] {
  const words = query.toLowerCase().split(/\s+/).filter(word => word !== "");

  return items.filter((item) => {
    const text = [item.name, item.subtitle, ...websitesOf(item)].join("\n").toLowerCase();

    return words.every(word => text.includes(word));
  });
}
