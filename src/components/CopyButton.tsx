import { createSignal } from "solid-js";
import { Button } from "./Button";

/** Copies `value`. `label` says what that is, for a screen reader. */
export function CopyButton(props: { label: string; value: string }) {
  const [isCopied, setCopied] = createSignal(false);

  const copy = async () => {
    await navigator.clipboard.writeText(props.value);
    setCopied(true);
    setTimeout(setCopied, 1500, false);
  };

  return (
    <Button intent="quiet" aria-label={`Copy ${props.label}`} onClick={() => void copy()}>
      <div class={["text-[16px]", isCopied() ? "i-lucide-check" : "i-lucide-copy"]} />
    </Button>
  );
}
