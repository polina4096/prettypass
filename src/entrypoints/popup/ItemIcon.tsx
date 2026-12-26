import type { Item, ItemKind } from "../../bitwarden/vault";
import { createSignal, Show, useContext } from "solid-js";
import { VaultContext } from "./VaultView";

const icons = {
  login: "i-lucide-globe",
  secureNote: "i-lucide-sticky-note",
  card: "i-lucide-credit-card",
  identity: "i-lucide-id-card",
  sshKey: "i-lucide-terminal",
  bankAccount: "i-lucide-landmark",
  passport: "i-lucide-book-user",
  driversLicense: "i-lucide-car",
} satisfies Record<ItemKind, string>;

/** The icon of the item's website, or one for its kind when there is none. */
export function ItemIcon(props: { item: Item }) {
  const vault = useContext(VaultContext);
  const [hasFailed, setFailed] = createSignal(false);

  return (
    <Show
      when={!hasFailed() && vault().iconUrl(props.item)}
      fallback={<div class={["shrink-0 text-[18px] text-detail", icons[props.item.kind]]} />}
    >
      {url => <img class="h-[18px] w-[18px] shrink-0 rounded-sm" src={url()} alt="" loading="lazy" onError={() => setFailed(true)} />}
    </Show>
  );
}
