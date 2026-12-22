import solid from "@solidjs/vite-plugin";
import UnoCSS from "unocss/vite";
import { defineConfig } from "wxt";

export default defineConfig({
  srcDir: "src",
  imports: false,
  manifest: {
    name: "prettypass",

    // With `activeTab` a click on the extension's icon gives access to the page in the current tab, and to no other.
    permissions: ["storage", "activeTab", "scripting"],

    // The address of the server is only known when the user types it, so access to it is asked for then.
    optional_host_permissions: ["https://*/*", "http://*/*"],

    // The SDK is a WebAssembly module, which the default policy does not let run.
    content_security_policy: {
      extension_pages: "script-src 'self' 'wasm-unsafe-eval'; object-src 'self'",
    },
  },
  vite: () => ({
    plugins: [
      // UnoCSS has to come before Solid, because Solid drops the quotes around a single class and UnoCSS can't find it then.
      UnoCSS(),

      // The performance tracks are a script of the dev server, and in an extension its address leads into the extension instead.
      solid({ performanceTracks: false }),
    ],
  }),
});
