import type { ShadowRootContentScriptUi } from "wxt/utils/content-script-ui/shadow-root";
import { render } from "@solidjs/web";
import { createShadowRootUi } from "wxt/utils/content-script-ui/shadow-root";
import { defineContentScript } from "wxt/utils/define-content-script";
import { fillForm, findLoginInputs } from "../../autofill/form";
import { sendMessage } from "../../autofill/messages";
import { Suggestions } from "./Suggestions";

import "virtual:uno.css";
import "../../colors.css";

/** Suggests the logins for a page when the user clicks on one of its login fields. */
export default defineContentScript({
  matches: ["https://*/*", "http://*/*"],
  cssInjectionMode: "ui",

  main(ctx) {
    let ui: ShadowRootContentScriptUi<() => void> | undefined;

    const close = () => {
      ui?.remove();
      ui = undefined;
    };

    const pick = async (id: string) => {
      close();
      fillForm(await sendMessage("getCredentials", id));
    };

    const suggest = async (input: HTMLInputElement) => {
      const { username, password, code } = findLoginInputs();
      const isForCode = code.includes(input);

      if (!isForCode && input !== username && input !== password) {
        return;
      }

      const suggestions = await sendMessage("getSuggestions");
      const logins = suggestions.filter(login => !isForCode || login.hasCode);

      const next = await createShadowRootUi(ctx, {
        name: "prettypass-suggestions",
        mode: "closed",
        position: "inline",

        // While a dialog is open, the browser ignores clicks on everything outside of it.
        anchor: input.closest("dialog") ?? document.documentElement,

        onMount: container => render(() => <Suggestions input={input} logins={logins} onPick={id => void pick(id)} />, container),
        onRemove: dispose => dispose?.(),
      });

      // The user can have left the field while the vault was loading.
      if (logins.length === 0 || document.activeElement !== input) {
        return;
      }

      close();
      ui = next;
      ui.mount();
    };

    ctx.addEventListener(window, "click", (event) => {
      if (event.isTrusted && event.target instanceof HTMLInputElement) {
        void suggest(event.target);
      }
    }, { capture: true });

    ctx.addEventListener(window, "keydown", event => event.key === "Escape" && close(), { capture: true });
    ctx.addEventListener(window, "input", close, { capture: true });
    ctx.addEventListener(window, "focusout", close, { capture: true });
  },
});
