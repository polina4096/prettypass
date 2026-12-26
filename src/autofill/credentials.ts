import type { Vault } from "../bitwarden/vault";
import type { Credentials } from "./form";

/** Decrypt what is filled for a login. */
export async function loadCredentials(vault: Vault, id: string): Promise<Credentials> {
  const { login } = await vault.open(id);

  return {
    username: login?.username,
    password: login?.password,
    code: login?.totp && currentCode(vault, login.totp),
  };
}

/** `undefined` when the key can't be read, because the username and the password can still be filled then. */
function currentCode(vault: Vault, key: string): string | undefined {
  try {
    return vault.totp(key, Date.now()).code;
  }
  catch {
    return undefined;
  }
}
