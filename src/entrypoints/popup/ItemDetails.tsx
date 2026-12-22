import type { ItemField } from "./fields";
import { CipherRepromptType } from "@bitwarden/sdk-internal";
import { useNavigate, useParams } from "@solidjs/router";
import { createMemo, createSignal, Errored, For, Show, useContext } from "solid-js";
import { Button } from "../../components/Button";
import { CopyButton } from "../../components/CopyButton";
import { ScrollArea } from "../../components/ScrollArea";
import { fieldsOf } from "./fields";
import { TotpField } from "./TotpField";
import { VaultContext } from "./VaultView";

export function ItemDetails() {
  const params = useParams<{ id: string }>();
  const navigate = useNavigate();
  const vault = useContext(VaultContext);

  const item = createMemo(() => vault().open(params.id));
  const asksForPassword = () => item().reprompt === CipherRepromptType.Password;

  return (
    <ScrollArea>
      <div class="flex flex-col gap-3 px-4 py-3">
        <div class="flex items-center gap-2">
          <Button intent="quiet" aria-label="Back to the list" onClick={() => navigate(-1)}>
            <div class="i-lucide-arrow-left text-[18px]" />
          </Button>
          <h1 class="m-0 min-w-0 break-words text-[16px] font-medium">{item().name}</h1>
        </div>
        <Show when={asksForPassword()}>
          <div class="text-detail">This item asks for the master password again. That is not supported yet, so its secrets stay hidden.</div>
        </Show>
        <For each={fieldsOf(item())}>
          {(field) => {
            const isLocked = () => field.kind !== "text" && (asksForPassword() || !item().viewPassword);

            return (
              <Show when={field.kind === "totp" && !isLocked()} fallback={<FieldRow field={field} isLocked={isLocked()} />}>
                <Errored fallback={<div class="text-danger" role="alert">The key of the one-time code can't be read.</div>}>
                  <TotpField field={field} />
                </Errored>
              </Show>
            );
          }}
        </For>
      </div>
    </ScrollArea>
  );
}

function FieldRow(props: { field: ItemField; isLocked: boolean }) {
  const [isRevealed, setRevealed] = createSignal(false);

  const isLink = () => /^https?:\/\//i.test(props.field.value);

  return (
    <div class="flex items-center gap-3">
      <div class="min-w-0 flex-1">
        <div class="text-[12px] text-detail">{props.field.label}</div>
        <div class="whitespace-pre-wrap break-words">
          <Show when={props.field.kind === "text" || isRevealed()} fallback="••••••••">
            <Show when={isLink()} fallback={props.field.value}>
              <a class="text-text" href={props.field.value} target="_blank" rel="noreferrer">{props.field.value}</a>
            </Show>
          </Show>
        </div>
      </div>
      <Show when={!props.isLocked}>
        <Show when={props.field.kind === "secret"}>
          <Button intent="quiet" aria-label={`${isRevealed() ? "Hide" : "Show"} ${props.field.label}`} onClick={() => setRevealed(shown => !shown)}>
            <div class={["text-[16px]", isRevealed() ? "i-lucide-eye-off" : "i-lucide-eye"]} />
          </Button>
        </Show>
        <CopyButton label={props.field.label} value={props.field.value} />
      </Show>
    </div>
  );
}
