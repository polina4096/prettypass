import type { CipherListView } from "@bitwarden/sdk-internal";
import type { Session } from "./session";
import { fetchSync } from "./api";
import { createClient, loadSdk } from "./sdk";
import { serverUrls } from "./server";
import { validAccessToken } from "./session";

export interface Vault {
  /** The items by name, without the ones in the trash and in the archive. */
  items: CipherListView[];

  /** How many items could not be decrypted, and are not in `items`. */
  unreadable: number;
}

/** Download the vault and decrypt what a list of it shows. */
export async function loadVault(session: Session): Promise<Vault> {
  const urls = serverUrls(session.account.server);
  const [{ profile, ciphers }] = await Promise.all([
    validAccessToken(session).then(token => fetchSync(urls, token)),
    loadSdk(),
  ]);

  using client = createClient(urls);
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

  using vault = client.vault();
  using ciphersClient = vault.ciphers();

  const kept = ciphers.filter(cipher => !cipher.deletedDate && !cipher.archivedDate);
  const { successes, failures } = await ciphersClient.decrypt_list_with_failures(kept);

  // An item whose name can't be decrypted still counts as a success to the SDK, and has an empty name.
  const items = successes.filter(item => item.name !== "");

  return {
    items: items.sort((a, b) => a.name.localeCompare(b.name)),
    unreadable: failures.length + successes.length - items.length,
  };
}
