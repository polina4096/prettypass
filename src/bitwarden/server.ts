import { browser } from "wxt/browser";

/** Where the services of a server are, without a slash at the end. */
export interface ServerUrls {
  api: string;
  identity: string;

  /** The icons of websites. */
  icons: string;
}

/** Bitwarden's own servers, which have a subdomain per service. */
const cloudDomains = ["bitwarden.com", "bitwarden.eu"];

/**
 * Read the address of a server as it is typed: `vault.example.com`, `http://localhost:8000`, `https://example.com/vault/`.
 *
 * Without a scheme it is `https`. The result has no slash at the end.
 */
export function parseServer(address: string): string {
  const trimmed = address.trim();
  const url = URL.parse(/^[a-z][a-z\d+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);

  if (url === null || !["http:", "https:"].includes(url.protocol)) {
    throw new Error("That is not the address of a server.");
  }

  return (url.origin + url.pathname).replace(/\/+$/, "");
}

export function serverUrls(server: string): ServerUrls {
  const { hostname } = new URL(server);
  const cloud = cloudDomains.find(domain => hostname === domain || hostname.endsWith(`.${domain}`));

  if (cloud !== undefined) {
    return {
      api: `https://api.${cloud}`,
      identity: `https://identity.${cloud}`,
      icons: `https://icons.${cloud.replace("bitwarden.com", "bitwarden.net")}`,
    };
  }

  return { api: `${server}/api`, identity: `${server}/identity`, icons: `${server}/icons` };
}

/**
 * Ask the user to let the extension talk to a server. The browser only asks once per server.
 *
 * Call this from a click or a key press, otherwise the browser refuses to ask.
 */
export async function requestAccess(urls: ServerUrls): Promise<void> {
  const origins = [urls.api, urls.identity].map((url) => {
    const { protocol, hostname } = new URL(url);

    return `${protocol}//${hostname}/*`;
  });

  if (!await browser.permissions.request({ origins })) {
    throw new Error("Without access to the server there is nothing to sign in to.");
  }
}
