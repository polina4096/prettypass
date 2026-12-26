import type { CipherListView, CipherListViewType, CipherView, LoginListView, PasswordManagerClient, TotpResponse } from "@bitwarden/sdk-internal";
import type { Profile } from "./api";
import type { Session } from "./session";
import { fetchSync } from "./api";
import { createClient, loadSdk } from "./sdk";
import { serverUrls } from "./server";
import { validAccessToken } from "./session";
import { iconUrl } from "./websites";

/** The kind of an item, such as `"login"` or `"secureNote"`. */
export type ItemKind = Extract<CipherListViewType, string> | (CipherListViewType extends infer T ? T extends object ? keyof T : never : never);

/** An item of the vault, with what a list of them shows. */
export interface Item extends Omit<CipherListView, "type"> {
  kind: ItemKind;

  /** What only a login has, such as its websites. `undefined` when the item is of another kind. */
  login: LoginListView | undefined;
}

export interface Vault {
  /** The items by name, without the ones in the trash and in the archive. */
  items: Item[];

  /** How many items could not be decrypted, and are not in `items`. */
  unreadable: number;

  iconUrl: (item: Item) => string | undefined;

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
  const items = successes.filter(item => item.name !== "").map(toItem);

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

/** The SDK gives the kind of an item as `"secureNote"` or as `{ login: … }`, which here is `kind` and `login`. */
function toItem({ type, ...item }: CipherListView): Item {
  return {
    ...item,
    kind: typeof type === "string" ? type : Object.keys(type)[0] as ItemKind,
    login: typeof type === "object" && "login" in type ? type.login : undefined,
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
