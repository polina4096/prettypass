import type { CipherListView, CipherListViewType } from "@bitwarden/sdk-internal";
import { For, Show, useContext } from "solid-js";
import { VaultContext } from "./VaultView";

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

export function ItemList() {
  const vault = useContext(VaultContext);

  return (
    <>
      <ul class="m-0 list-none px-0 py-1.5">
        <For each={vault().items} fallback={<li class="text-detail px-4 py-2">The vault is empty.</li>}>
          {item => <ItemRow item={item} />}
        </For>
      </ul>
      <Show when={vault().unreadable > 0}>
        <div class="text-danger px-4 py-2">
          {`Items that could not be decrypted: ${vault().unreadable}`}
        </div>
      </Show>
    </>
  );
}

function ItemRow(props: { item: CipherListView }) {
  return (
    <li>
      <a class="hover:bg-hover flex items-center gap-3 px-4 py-1.5 text-text no-underline" href={`#/items/${props.item.id}`}>
        <div class={["shrink-0 text-[18px] text-detail", icons[kindOf(props.item.type)]]} />
        <div class="min-w-0">
          <div class="truncate">{props.item.name}</div>
          <Show when={props.item.subtitle}>
            <div class="text-detail truncate text-[12px]">{props.item.subtitle}</div>
          </Show>
        </div>
      </a>
    </li>
  );
}
