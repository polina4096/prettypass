import { createRouter, hashHistory } from "@solidjs/router";
import { ItemDetails } from "./ItemDetails";
import { ItemList } from "./ItemList";
import { SignIn } from "./SignIn";
import { VaultView } from "./VaultView";

export const App = createRouter({
  history: hashHistory(),
  routes: [
    {
      path: "/",
      component: VaultView,
      children: [
        { path: "/", component: ItemList },
        { path: "/items/:id", component: ItemDetails },
      ],
    },
    { path: "/sign-in", component: SignIn },
  ],
});
