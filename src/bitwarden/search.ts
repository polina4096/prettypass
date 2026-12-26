import type { Item } from "./vault";
import { websitesOf } from "./websites";

/** The items that have every word of the query in their name, their subtitle or the address of a website. */
export function searchItems(items: Item[], query: string): Item[] {
  const words = query.toLowerCase().split(/\s+/).filter(word => word !== "");

  return items.filter((item) => {
    const text = [item.name, item.subtitle, ...websitesOf(item)].join("\n").toLowerCase();

    return words.every(word => text.includes(word));
  });
}
