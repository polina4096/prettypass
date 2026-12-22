import presetIcons from "@unocss/preset-icons";
import presetRemToPx from "@unocss/preset-rem-to-px";
import presetWind3 from "@unocss/preset-wind3";
import transformerDirectives from "@unocss/transformer-directives";
import { defineConfig } from "unocss";

export default defineConfig({
  presets: [
    presetRemToPx(),
    presetWind3({
      dark: {
        dark: "[data-kb-theme=\"dark\"]",
        light: "[data-kb-theme=\"light\"]",
      },
    }),
    presetIcons({
      collections: {
        lucide: () => import("@iconify-json/lucide/icons.json").then(i => i.default),
      },
    }),
  ],
  transformers: [
    transformerDirectives(),
  ],
  theme: {
    colors: {
      "text": "var(--color-text)",
      "bg": "var(--color-bg)",
      "detail": "var(--color-detail)",
      "faint": "var(--color-faint)",
      "hover": "var(--color-hover)",
      "accent": "var(--color-accent)",
      "on-accent": "var(--color-on-accent)",
      "danger": "var(--color-danger)",
    },
  },
});
