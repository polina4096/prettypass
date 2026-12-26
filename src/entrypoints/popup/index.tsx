import { ColorModeProvider } from "@kobalte/core/color-mode";
import { render } from "@solidjs/web";
import { Loading } from "solid-js";

import { App } from "./App";

import "@unocss/reset/sanitize/sanitize.css";
import "@unocss/reset/sanitize/assets.css";
import "virtual:uno.css";
import "../../colors.css";
import "./index.css";

const root = document.getElementById("root");

render(() => (
  <ColorModeProvider>
    <App>
      {props => <Loading>{props.children}</Loading>}
    </App>
  </ColorModeProvider>
), root!);
