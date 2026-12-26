import type { CipherListView, LoginListView, LoginUriView } from "@bitwarden/sdk-internal";
import type { ServerUrls } from "./server";
import { UriMatchType } from "@bitwarden/sdk-internal";
import { parse } from "tldts";

/** The addresses of the websites of a login, as they were typed. Other items have none. */
export function websitesOf(item: CipherListView): string[] {
  return urisOf(item).flatMap(({ uri }) => uri ?? []);
}

/** Whether a login is for the page at an address, by the match detection that is set for each of its websites. */
export function isForPage(item: CipherListView, pageUrl: string): boolean {
  return urisOf(item).some(({ uri, match }) => uri !== undefined && matches(uri, match ?? UriMatchType.Domain, pageUrl));
}

/**
 * Where the server has the icon of an item's first website.
 *
 * `undefined` when the item has no website on the internet, such as `androidapp://com.example` or `http://localhost`.
 */
export function iconUrl(urls: ServerUrls, item: CipherListView): string | undefined {
  const [website = ""] = websitesOf(item);
  const url = parseWebsite(website);

  if (url === undefined || !url.hostname.includes(".")) {
    return undefined;
  }

  return `${urls.icons}/${url.hostname}/icon.png`;
}

/** The login of an item. `undefined` when the item is of another kind, such as a card or a note. */
export function loginOf(item: CipherListView): LoginListView | undefined {
  // The SDK gives the kind as an object for some kinds and as a string for others, and `in` throws on a string.
  return typeof item.type === "object" && "login" in item.type ? item.type.login : undefined;
}

function urisOf(item: CipherListView): LoginUriView[] {
  return loginOf(item)?.uris ?? [];
}

/** Read the address of a website as it is typed. `undefined` when it is something else, such as `androidapp://com.example`. */
function parseWebsite(website: string): URL | undefined {
  const url = URL.parse(website.includes("://") ? website : `https://${website}`);

  return url !== null && ["http:", "https:"].includes(url.protocol) ? url : undefined;
}

function matches(website: string, match: UriMatchType, pageUrl: string): boolean {
  switch (match) {
    case UriMatchType.Domain:
    case UriMatchType.Host: {
      const url = parseWebsite(website);
      const page = new URL(pageUrl);

      // Anyone on the network can pretend to be the `http` version of a website.
      if (url === undefined || (website.startsWith("https:") && page.protocol === "http:")) {
        return false;
      }

      return match === UriMatchType.Host ? url.host === page.host : domainOf(url) === domainOf(page);
    }

    case UriMatchType.StartsWith:
      return pageUrl.startsWith(website);

    case UriMatchType.Exact:
      return pageUrl === website;

    case UriMatchType.RegularExpression:
      try {
        return new RegExp(website, "i").test(pageUrl);
      }
      catch {
        // The expression is typed by the user and can be malformed.
        return false;
      }

    case UriMatchType.Never:
      return false;
  }
}

/** `example.co.uk` for `https://login.example.co.uk`. An IP address or `localhost` is returned whole. */
function domainOf(url: URL): string {
  // With private domains `foo.github.io` and `bar.github.io` are two websites, because they belong to different people.
  return parse(url.hostname, { allowPrivateDomains: true }).domain ?? url.hostname;
}
