import type { CipherListView, CipherListViewType } from "@bitwarden/sdk-internal";
import { formAction, query } from "@solidjs/router";
import { redirect } from "@solidjs/web";
import { createMemo, Errored, For, Loading, Show } from "solid-js";
import { currentSession } from "../../bitwarden/session";
import { loadVault } from "../../bitwarden/vault";
import { Button } from "../../components/Button";

type Kind = Extract<CipherListViewType, string> | (CipherListViewType extends infer T ? T extends object ? keyof T : never : never);

const icons = {
  login: "i-lucide-globe",
  secureNote: "i-lucide-sticky-note",
  card: "i-lucide-credit-card",
  identity: "i-lucide-id-card",
  sshKey: "i-lucide-terminal",
  bankAccount: "i-lucide-landmark",
  passport: "i-lucide-book-user",
  driversLicense: "i-lucide-car",
} satisfies Record<Kind, string>;

/** The kind of an item, which the SDK gives as `"identity"` or as `{ login: … }`. */
function kindOf(type: CipherListViewType): Kind {
  return typeof type === "string" ? type : Object.keys(type)[0] as Kind;
}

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

export function VaultView() {
  const session = createMemo(() => getSession());
  const vault = createMemo(() => loadVault(session()));

  return (
    <div class="max-h-[560px] flex flex-col">
      <header class="border-faint flex items-center justify-between gap-4 border-0 border-b border-solid px-4 py-2.5">
        <div class="text-detail truncate">{session().account.email}</div>
        <form action={signOutAction} method="post">
          <Button type="submit" intent="quiet">Sign out</Button>
        </form>
      </header>
      <main class="min-h-0 overflow-y-auto py-1.5">
        <Errored fallback={error => <div class="text-danger px-4 py-2" role="alert">{(error() as Error).message}</div>}>
          <Loading fallback={<div class="text-detail px-4 py-2">Loading…</div>}>
            <ul class="m-0 list-none p-0">
              <For each={vault().items} fallback={<li class="text-detail px-4 py-2">The vault is empty.</li>}>
                {item => <ItemRow item={item} />}
              </For>
            </ul>
            <Show when={vault().unreadable > 0}>
              <div class="text-danger px-4 py-2">
                {`Items that could not be decrypted: ${vault().unreadable}`}
              </div>
            </Show>
          </Loading>
        </Errored>
      </main>
    </div>
  );
}

function ItemRow(props: { item: CipherListView }) {
  return (
    <li class="flex items-center gap-3 px-4 py-1.5">
      <div class={["shrink-0 text-[18px] text-detail", icons[kindOf(props.item.type)]]} />
      <div class="min-w-0">
        <div class="truncate">{props.item.name}</div>
        <Show when={props.item.subtitle}>
          <div class="text-detail truncate text-[12px]">{props.item.subtitle}</div>
        </Show>
      </div>
    </li>
  );
}
