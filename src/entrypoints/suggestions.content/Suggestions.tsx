import type { Suggestion } from "../../autofill/messages";
import { For, onSettled, Show } from "solid-js";

/** A list of logins under a field of the page. */
export function Suggestions(props: {
  input: HTMLInputElement;
  logins: Suggestion[];
  onPick: (id: string) => void;
}) {
  let list!: HTMLDivElement;
  let isSeen = false;

  onSettled(() => {
    list.showPopover({ source: props.input });

    // A page could make the list transparent or cover it, so that the user clicks on a login without knowing.
    const observer = new IntersectionObserver((entries) => {
      isSeen = entries.at(-1)!.isVisible;
    }, { trackVisibility: true, delay: 100 });

    observer.observe(list);

    return () => observer.disconnect();
  });

  const pick = (event: MouseEvent, id: string) => {
    if (event.isTrusted && isSeen) {
      props.onPick(id);
    }
  };

  return (
    <div
      ref={list}
      class="[position-area:bottom_span-right] [position-try-fallbacks:flip-block] inset-auto m-0 box-border max-h-60 min-w-[max(anchor-size(width),200px)] overflow-y-auto border border-faint rounded-md border-solid bg-bg p-1 text-[14px] text-text leading-normal font-sans"
      popover="manual"
      data-kb-theme={matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"}
      // The field keeps the focus, otherwise the list closes before the click.
      onMouseDown={event => event.preventDefault()}
    >
      <For each={props.logins}>
        {login => (
          <button
            class="block w-full cursor-pointer rounded border-none bg-transparent px-2 py-1 text-left text-text font-inherit hover:bg-hover"
            type="button"
            onClick={event => pick(event, login.id)}
          >
            <div class="truncate">{login.name}</div>
            <Show when={login.username}>
              <div class="truncate text-[12px] text-detail">{login.username}</div>
            </Show>
          </button>
        )}
      </For>
    </div>
  );
}
