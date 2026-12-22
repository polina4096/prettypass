import type { CipherListView, CipherView, PasswordManagerClient, TotpResponse } from "@bitwarden/sdk-internal";
import type { Profile } from "./api";
import type { Session } from "./session";
import { fetchSync } from "./api";
import { createClient, loadSdk } from "./sdk";
import { serverUrls } from "./server";
import { validAccessToken } from "./session";
import { iconUrl } from "./websites";

export interface Vault {
  /** The items by name, without the ones in the trash and in the archive. */
  items: CipherListView[];

  /** How many items could not be decrypted, and are not in `items`. */
  unreadable: number;

  iconUrl: (item: CipherListView) => string | undefined;

  /** Decrypt everything there is about an item. */
  open: (id: string) => Promise<CipherView>;

  /** The one-time code that a key gives at a time, in milliseconds since the epoch. */
  totp: (key: string, time: number) => TotpResponse;
}

/** Download the vault and decrypt what a list of it shows. */
export async function loadVault(session: Session): Promise<Vault> {
  const urls = serverUrls(session.account.server);
  const [{ profile, ciphers }] = await Promise.all([
    validAccessToken(session).then(token => fetchSync(urls, token)),
    loadSdk(),
  ]);

  const kept = ciphers.filter(cipher => !cipher.deletedDate && !cipher.archivedDate);

  using client = await unlockedClient(session, profile);
  const { successes, failures } = await client.vault().ciphers().decrypt_list_with_failures(kept);

  // An item whose name can't be decrypted still counts as a success to the SDK, and has an empty name.
  const items = successes.filter(item => item.name !== "");

  return {
    items: items.sort((a, b) => a.name.localeCompare(b.name)),
    unreadable: failures.length + successes.length - items.length,

    iconUrl: item => iconUrl(urls, item),

    open: async (id) => {
      const cipher = kept.find(cipher => String(cipher.id) === id);

      if (cipher === undefined) {
        throw new Error("This item is not in the vault.");
      }

      using client = await unlockedClient(session, profile);
      return await client.vault().ciphers().decrypt(cipher);
    },

    totp: (key, time) => {
      using client = createClient(urls);

      return client.vault().totp().generate_totp(key, time);
    },
  };
}

async function unlockedClient(session: Session, profile: Profile): Promise<PasswordManagerClient> {
  const client = createClient(serverUrls(session.account.server));
  using crypto = client.crypto();

  await crypto.initialize_user_crypto({
    userId: profile.id,
    kdfParams: session.kdf,
    email: session.account.email,
    accountCryptographicState: session.cryptoState,
    method: { decryptedKey: { decrypted_user_key: session.userKey } },
  });

  await crypto.initialize_org_crypto({
    organizationKeys: new Map(profile.organizations.map(organization => [organization.id, organization.key])),
  });

  return client;
}
