import type { CipherListView } from "@bitwarden/sdk-internal";
import type { Vault } from "../bitwarden/vault";
import { CipherRepromptType } from "@bitwarden/sdk-internal";
import pMemoize, { pMemoizeClear } from "p-memoize";
import { defineBackground } from "wxt/utils/define-background";
import { loadCredentials } from "../autofill/credentials";
import { onMessage } from "../autofill/messages";
import { currentSession } from "../bitwarden/session";
import { loadVault } from "../bitwarden/vault";
import { isForPage, loginOf } from "../bitwarden/websites";

export default defineBackground({
  // Without this WXT bundles everything the background imports into one file,
  // which includes the 9 MB wasm of the SDK. Setting type to `"module"` let's
  // us share the SDK code with the popup.
  type: "module",

  main() {
    const getVault = pMemoize(async () => {
      const session = await currentSession.getValue();
      return session === null ? undefined : loadVault(session);
    });

    const pageLogins = (
      vault: Vault | undefined,
      pageUrl: string | undefined,
    ) => {
      if (vault === undefined || pageUrl === undefined) {
        return [];
      }

      const asksForPassword = (item: CipherListView) => item.reprompt === CipherRepromptType.Password;
      return vault.items.filter(item => !asksForPassword(item) && isForPage(item, pageUrl));
    };

    currentSession.watch(() => pMemoizeClear(getVault));

    onMessage("getSuggestions", async ({ sender }) => {
      return pageLogins(await getVault(), sender.url).map(item => ({
        id: String(item.id),
        name: item.name,
        username: item.subtitle,
        hasCode: loginOf(item)?.totp !== undefined,
      }));
    });

    onMessage("getCredentials", async ({ data: id, sender }) => {
      const vault = await getVault();

      // A page can't be trusted to only ask for what was suggested to it.
      if (vault === undefined || !pageLogins(vault, sender.url).some(item => String(item.id) === id)) {
        throw new Error("This login is not for this page.");
      }

      return await loadCredentials(vault, id);
    });
  },
});
