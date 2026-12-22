import type { CipherListView, CipherListViewType } from "@bitwarden/sdk-internal";
import { useSearchParams } from "@solidjs/router";
import { createMemo, For, onSettled, Show, useContext } from "solid-js";
import { searchItems } from "../../bitwarden/search";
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

  // The query is in the address, so that it is still there after going back from an item.
  const [params, setParams] = useSearchParams<{ q: string }>();
  const query = () => params.q ?? "";
  const found = createMemo(() => searchItems(vault().items, query()));

  let input!: HTMLInputElement;

  // The `autofocus` attribute only works when the popup opens, and not when coming back from an item.
  onSettled(() => input.focus({ preventScroll: true }));

  return (
    <>
      <div class="border-faint sticky top-10 z-1 border-0 border-b border-solid bg-bg">
        <input
          class="placeholder:text-detail h-10 w-full border-none bg-transparent px-4 focus-visible:outline-none"
          type="search"
          aria-label="Search the vault"
          placeholder="Search"
          ref={input}
          spellcheck={false}
          value={query()}
          onInput={event => setParams({ q: event.currentTarget.value }, { replace: true, scroll: true })}
        />
      </div>
      <ul class="m-0 list-none px-0 py-1.5">
        <For each={found()} fallback={<li class="text-detail px-4 py-2">{query() === "" ? "The vault is empty." : "Nothing found."}</li>}>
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
