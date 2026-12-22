import type { Account } from "../../bitwarden/session";
import { formAction, useSubmissions } from "@solidjs/router";
import { redirect } from "@solidjs/web";
import { createMemo, Show } from "solid-js";
import { storage } from "wxt/utils/storage";
import { signIn } from "../../bitwarden/session";
import { Button } from "../../components/Button";
import { TextField } from "../../components/TextField";

/**
 * What was typed into the sign-in form, without the password.
 *
 * It is saved on every change, because the browser closes the popup on any
 * click outside of it, and the form would be empty again.
 */
const typedAccount = storage.defineItem<Account>("local:account", { fallback: { server: "", email: "" } });

const signInAction = formAction(async (form: FormData) => {
  await signIn(
    String(form.get("server")),
    String(form.get("email")),
    String(form.get("password")),
  );

  throw redirect("/");
}, "sign-in");

export function SignIn() {
  const account = createMemo(() => typedAccount.getValue());
  const submissions = useSubmissions(signInAction);

  const save = (event: InputEvent & { currentTarget: HTMLFormElement }) => {
    const form = new FormData(event.currentTarget);

    void typedAccount.setValue({
      server: String(form.get("server")),
      email: String(form.get("email")),
    });
  };

  return (
    <form class="flex flex-col gap-3 p-4" action={signInAction} method="post" onInput={save}>
      <TextField name="server" label="Server" placeholder="vault.example.com" defaultValue={account().server} autofocus={account().server === ""} />
      <TextField name="email" label="Email" type="email" defaultValue={account().email} />
      <TextField name="password" label="Master password" type="password" autofocus={account().server !== ""} />
      <Show when={submissions.at(-1)?.error}>
        {error => <div class="text-danger" role="alert">{error().message}</div>}
      </Show>
      <Button type="submit">Sign in</Button>
    </form>
  );
}
