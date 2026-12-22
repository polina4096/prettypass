import type { Accessor, Element } from "solid-js";
import type { Page } from "../../autofill/page";
import type { Vault } from "../../bitwarden/vault";
import { formAction, query } from "@solidjs/router";
import { redirect } from "@solidjs/web";
import { createContext, createMemo, Errored, Loading } from "solid-js";
import { currentPage } from "../../autofill/page";
import { currentSession } from "../../bitwarden/session";
import { loadVault } from "../../bitwarden/vault";
import { Button } from "../../components/Button";

export const VaultContext = createContext<Accessor<Vault>>();

/** The page that is open in the browser, or `undefined` when it is not a website. */
export const PageContext = createContext<Accessor<Page | undefined>>();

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
 * The vault is loaded here once, and the pages get it from `VaultContext`. It is the same with `PageContext`.
 */
export function VaultView(props: { children?: Element }) {
  const session = createMemo(() => getSession());
  const vault = createMemo(() => loadVault(session()));
  const page = createMemo(() => currentPage());

  return (
    <VaultContext value={vault}>
      <PageContext value={page}>
        <div class="max-h-[600px] flex flex-col">
          <header class="h-10 flex shrink-0 items-center justify-between gap-4 border-0 border-b border-faint border-solid px-4">
            <div class="truncate text-detail">{session().account.email}</div>
            <form action={signOutAction} method="post">
              <Button type="submit" intent="quiet">Sign out</Button>
            </form>
          </header>
          <main class="min-h-0 flex flex-col">
            <Errored fallback={error => <div class="px-4 py-2 text-danger" role="alert">{(error() as Error).message}</div>}>
              <Loading fallback={<div class="px-4 py-2 text-detail">Loading…</div>}>
                {props.children}
              </Loading>
            </Errored>
          </main>
        </div>
      </PageContext>
    </VaultContext>
  );
}
