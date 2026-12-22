import type { CipherListView } from "@bitwarden/sdk-internal";
import type { Page } from "../../autofill/page";
import { createSignal, Show, useContext } from "solid-js";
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

  /** `undefined` when the key can't be read, because the username and the password can still be filled then. */
  const currentCode = (key: string) => {
    try {
      return vault().totp(key, Date.now()).code;
    }
    catch {
      return undefined;
    }
  };

  const fill = async () => {
    try {
      const { login } = await vault().open(String(props.item.id));

      await fillPage(props.page, {
        username: login?.username,
        password: login?.password,
        code: login?.totp && currentCode(login.totp),
      });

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
