import solid from "@solidjs/vite-plugin";
import UnoCSS from "unocss/vite";
import { defineConfig } from "wxt";

export default defineConfig({
  srcDir: "src",
  imports: false,
  manifest: {
    name: "prettypass",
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
