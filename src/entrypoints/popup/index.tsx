import { ColorModeProvider } from "@kobalte/core/color-mode";
import { render } from "@solidjs/web";

import { App } from "./App";

import "@unocss/reset/sanitize/sanitize.css";
import "@unocss/reset/sanitize/assets.css";
import "virtual:uno.css";
import "./index.css";

const root = document.getElementById("root");

render(() => (
  <ColorModeProvider>
    <App />
  </ColorModeProvider>
), root!);
