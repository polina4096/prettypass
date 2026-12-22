import type { ItemField } from "./fields";
import { createMemo, createSignal, onSettled, useContext } from "solid-js";
import { CopyButton } from "../../components/CopyButton";
import { VaultContext } from "./VaultView";

/** The current one-time code of a login. The value of the field is the key it is made from. */
export function TotpField(props: { field: ItemField }) {
  const vault = useContext(VaultContext);
  const [now, setNow] = createSignal(Date.now());

  onSettled(() => {
    let timer: ReturnType<typeof setTimeout>;

    const wait = () => {
      timer = setTimeout(() => {
        setNow(Date.now());
        wait();
      }, 1000 - Date.now() % 1000);
    };

    wait();

    return () => clearTimeout(timer);
  });

  const totp = createMemo(() => vault().totp(props.field.value, now()));
  const secondsLeft = () => totp().period - Math.floor(now() / 1000) % totp().period;

  // `123456` is shown as `123 456`, codes which have letters remain unchanged.
  const spacedCode = () => totp().code.replace(/^\d{3}(?=\d{3}$)|^\d{4}(?=\d{4}$)/, "$& ");

  return (
    <div class="flex items-center gap-3">
      <div class="min-w-0 flex-1">
        <div class="text-[12px] text-detail">{props.field.label}</div>
        <div class="tabular-nums">{spacedCode()}</div>
      </div>
      <Countdown secondsLeft={secondsLeft()} period={totp().period} />
      <CopyButton label={props.field.label} value={totp().code} />
    </div>
  );
}

/** The seconds that are left, in a circle with a dot for every second. An arc covers the dots of the ones left. */
function Countdown(props: { secondsLeft: number; period: number }) {
  // The circle is 100 long.
  const second = () => 100 / props.period;

  // A dot is a dash of no length with round ends. The long gap at the end keeps the pattern from starting over.
  const dots = () => `${`0 ${second()} `.repeat(props.period - 1)}0 100`;

  return (
    <div class={["relative h-8 w-8 flex shrink-0 items-center justify-center", props.secondsLeft <= 5 ? "text-danger" : "text-detail"]}>
      <svg class="absolute inset-0 -rotate-90" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <circle class="opacity-30" cx="16" cy="16" r="15" pathLength="100" stroke-dasharray={dots()} />
        <circle
          class={[
            "transition-all",
            // Every second the arc jumps back by a dot and comes to rest, and a new code fills the circle in one longer sweep.
            props.secondsLeft === props.period
              ? "duration-600 ease-[cubic-bezier(0.65,0,0.35,1)]"
              : "duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]",
          ]}
          cx="16"
          cy="16"
          r="15"
          pathLength="100"
          stroke-dasharray={`${(props.secondsLeft - 1) * second()} 100`}
        />
      </svg>
      <div class="text-[11px] tabular-nums">{props.secondsLeft}</div>
    </div>
  );
}
