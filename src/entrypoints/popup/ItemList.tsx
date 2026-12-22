import type { CipherListView } from "@bitwarden/sdk-internal";
import { useSearchParams } from "@solidjs/router";
import { createMemo, For, onSettled, Show, useContext } from "solid-js";
import { searchItems } from "../../bitwarden/search";
import { ScrollArea } from "../../components/ScrollArea";
import { ItemIcon } from "./ItemIcon";
import { VaultContext } from "./VaultView";

/** How far the list was scrolled when it was last on screen, for coming back from an item. */
let lastScrollTop = 0;

export function ItemList() {
  const vault = useContext(VaultContext);

  // The query is in the address, so that it is still there after going back from an item.
  const [params, setParams] = useSearchParams<{ q: string }>();
  const query = () => params.q ?? "";
  const found = createMemo(() => searchItems(vault().items, query()));

  let input!: HTMLInputElement;
  let list!: HTMLDivElement;

  // The `autofocus` attribute only works when the popup opens, and not when coming back from an item.
  onSettled(() => {
    input.focus();
    list.scrollTop = lastScrollTop;
  });

  const search = (query: string) => {
    setParams({ q: query }, { replace: true });
    list.scrollTop = 0;
  };

  return (
    <>
      <div class="border-0 border-b border-faint border-solid">
        <input
          class="h-10 w-full border-none bg-transparent px-4 placeholder:text-detail focus-visible:outline-none"
          type="search"
          aria-label="Search the vault"
          placeholder="Search"
          ref={input}
          spellcheck={false}
          value={query()}
          onInput={event => search(event.currentTarget.value)}
        />
      </div>
      <ScrollArea ref={element => list = element} onScroll={() => lastScrollTop = list.scrollTop}>
        <ul class="m-0 list-none px-0">
          <For each={found()} fallback={<li class="px-4 py-2 text-detail">{query() === "" ? "The vault is empty." : "Nothing found."}</li>}>
            {item => <ItemRow item={item} />}
          </For>
        </ul>
        <Show when={vault().unreadable > 0}>
          <div class="px-4 py-2 text-danger">
            {`Items that could not be decrypted: ${vault().unreadable}`}
          </div>
        </Show>
      </ScrollArea>
    </>
  );
}

function ItemRow(props: { item: CipherListView }) {
  return (
    <li>
      <a class="flex items-center gap-3 px-4 py-1.5 text-text no-underline hover:bg-hover" href={`#/items/${props.item.id}`}>
        <ItemIcon item={props.item} />
        <div class="min-w-0">
          <div class="truncate">{props.item.name}</div>
          <Show when={props.item.subtitle}>
            <div class="truncate text-[12px] text-detail">{props.item.subtitle}</div>
          </Show>
        </div>
      </a>
    </li>
  );
}
