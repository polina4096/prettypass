import type { CipherListView } from "@bitwarden/sdk-internal";
import type { Page } from "../../autofill/page";
import { createSignal, Show, useContext } from "solid-js";
import { loadCredentials } from "../../autofill/credentials";
import { fillPage } from "../../autofill/page";
import { Menu, MenuItem } from "../../components/Menu";
import { VaultContext } from "./VaultView";

/**
 * What can be done with a login on the page it is for.
 *
 * When that fails, the reason takes a line of its own, so the parent has to be a flex container that wraps.
 */
export function ItemMenu(props: { item: CipherListView; page: Page }) {
  const vault = useContext(VaultContext);
  const [error, setError] = createSignal<string>();

  const fill = async () => {
    try {
      await fillPage(props.page, await loadCredentials(vault(), String(props.item.id)));
      window.close();
    }
    catch (error) {
      setError((error as Error).message);
    }
  };

  return (
    <>
      <div class="pr-3">
        <Menu label={`Actions for ${props.item.name}`}>
          <MenuItem onSelect={() => void fill()}>Fill</MenuItem>
        </Menu>
      </div>
      <Show when={error()}>
        {error => <div class="basis-full px-4 pb-1.5 text-[12px] text-danger" role="alert">{error()}</div>}
      </Show>
    </>
  );
}
