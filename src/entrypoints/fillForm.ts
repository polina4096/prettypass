import { defineUnlistedScript } from "wxt/utils/define-unlisted-script";
import { fillForm } from "../autofill/form";

declare global {
  function fillForm(credentials: import("../autofill/form").Credentials): boolean;
}

/** Defines `fillForm` globally, as `executeScript` runs its function in the page's isolated context. */
export default defineUnlistedScript(() => {
  Object.assign(globalThis, { fillForm });
});
