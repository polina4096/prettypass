import type { ItemField } from "./fields";
import { CipherRepromptType } from "@bitwarden/sdk-internal";
import { useParams } from "@solidjs/router";
import { createMemo, createSignal, For, Show, useContext } from "solid-js";
import { Button } from "../../components/Button";
import { fieldsOf } from "./fields";
import { VaultContext } from "./VaultView";

export function ItemDetails() {
  const params = useParams<{ id: string }>();
  const vault = useContext(VaultContext);

  const item = createMemo(() => vault().open(params.id));
  const asksForPassword = () => item().reprompt === CipherRepromptType.Password;

  return (
    <div class="flex flex-col gap-3 px-4 py-3">
      <div class="flex items-center gap-2">
        <a class="text-detail i-lucide-arrow-left shrink-0 text-[18px] hover:text-text" href="#/" aria-label="Back to the list" />
        <h1 class="m-0 min-w-0 break-words text-[16px] font-medium">{item().name}</h1>
      </div>
      <Show when={asksForPassword()}>
        <div class="text-detail">This item asks for the master password again. That is not supported yet, so its secrets stay hidden.</div>
      </Show>
      <For each={fieldsOf(item())}>
        {field => <FieldRow field={field} isLocked={field.isSecret && (asksForPassword() || !item().viewPassword)} />}
      </For>
    </div>
  );
}

function FieldRow(props: { field: ItemField; isLocked: boolean }) {
  const [isRevealed, setRevealed] = createSignal(false);
  const [isCopied, setCopied] = createSignal(false);

  const isLink = () => /^https?:\/\//i.test(props.field.value);

  const copy = async () => {
    await navigator.clipboard.writeText(props.field.value);
    setCopied(true);
    setTimeout(setCopied, 1500, false);
  };

  return (
    <div class="flex items-center gap-3">
      <div class="min-w-0 flex-1">
        <div class="text-detail text-[12px]">{props.field.label}</div>
        <div class="whitespace-pre-wrap break-words">
          <Show when={!props.field.isSecret || isRevealed()} fallback="••••••••">
            <Show when={isLink()} fallback={props.field.value}>
              <a class="text-text" href={props.field.value} target="_blank" rel="noreferrer">{props.field.value}</a>
            </Show>
          </Show>
        </div>
      </div>
      <Show when={!props.isLocked}>
        <Show when={props.field.isSecret}>
          <Button intent="quiet" aria-label={`${isRevealed() ? "Hide" : "Show"} ${props.field.label}`} onClick={() => setRevealed(shown => !shown)}>
            <div class={["text-[16px]", isRevealed() ? "i-lucide-eye-off" : "i-lucide-eye"]} />
          </Button>
        </Show>
        <Button intent="quiet" aria-label={`Copy ${props.field.label}`} onClick={() => void copy()}>
          <div class={["text-[16px]", isCopied() ? "i-lucide-check" : "i-lucide-copy"]} />
        </Button>
      </Show>
    </div>
  );
}
