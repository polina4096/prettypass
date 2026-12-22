import type { Accessor, Element } from "solid-js";
import type { Vault } from "../../bitwarden/vault";
import { formAction, query } from "@solidjs/router";
import { redirect } from "@solidjs/web";
import { createContext, createMemo, Errored, Loading } from "solid-js";
import { currentSession } from "../../bitwarden/session";
import { loadVault } from "../../bitwarden/vault";
import { Button } from "../../components/Button";

export const VaultContext = createContext<Accessor<Vault>>();

const getSession = query(async () => {
  const session = await currentSession.getValue();

  if (session === null) {
    throw redirect("/sign-in");
  }

  return session;
}, "session");

const signOutAction = formAction(async () => {
  await currentSession.removeValue();

  throw redirect("/sign-in");
}, "sign-out");

/**
 * What every page of the vault has around it.
 *
 * The vault is loaded here once, and the pages get it from `VaultContext`.
 */
export function VaultView(props: { children?: Element }) {
  const session = createMemo(() => getSession());
  const vault = createMemo(() => loadVault(session()));

  return (
    <VaultContext value={vault}>
      <header class="border-faint sticky top-0 z-1 flex items-center justify-between gap-4 border-0 border-b border-solid bg-bg px-4 py-2.5">
        <div class="text-detail truncate">{session().account.email}</div>
        <form action={signOutAction} method="post">
          <Button type="submit" intent="quiet">Sign out</Button>
        </form>
      </header>
      <main>
        <Errored fallback={error => <div class="text-danger px-4 py-2" role="alert">{(error() as Error).message}</div>}>
          <Loading fallback={<div class="text-detail px-4 py-2">Loading…</div>}>
            {props.children}
          </Loading>
        </Errored>
      </main>
    </VaultContext>
  );
}
