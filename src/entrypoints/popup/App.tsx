import { createRouter, hashHistory } from "@solidjs/router";
import { SignIn } from "./SignIn";
import { VaultView } from "./VaultView";

export const App = createRouter({
  history: hashHistory(),
  routes: [
    { path: "/", component: VaultView },
    { path: "/sign-in", component: SignIn },
  ],
});
