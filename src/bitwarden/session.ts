import type { B64, EncString, Kdf, WrappedAccountCryptographicState } from "@bitwarden/sdk-internal";
import type { ServerUrls } from "./server";
import { isPasswordLoginError, isPasswordPreloginError, PureCrypto } from "@bitwarden/sdk-internal";
import { storage } from "wxt/utils/storage";
import { fetchProfile, refreshToken } from "./api";
import { createClient, loadSdk } from "./sdk";
import { parseServer, requestAccess, serverUrls } from "./server";

export interface Account {
  server: string;
  email: string;
}

/** Everything that is needed to read the vault without the master password. */
export interface Session {
  account: Account;
  accessToken: string;
  refreshToken: string | undefined;

  /** When the access token expires, in milliseconds since the epoch. */
  expiresAt: number;

  /** The key the vault is encrypted with, itself not encrypted. */
  userKey: B64;

  kdf: Kdf;
  cryptoState: WrappedAccountCryptographicState;
}

/**
 * The session of the signed-in user, or `null`.
 *
 * It holds the user key, so it is in the storage area that the browser keeps in
 * memory only. It is gone when the browser is closed.
 */
export const currentSession = storage.defineItem<Session>("session:session");

const deviceId = storage.defineItem<string>("local:deviceId", { init: () => crypto.randomUUID() });

/**
 * Sign in with the master password.
 *
 * Call this from a click or a key press, because it may have to ask for access to the server.
 */
export async function signIn(address: string, email: string, password: string): Promise<void> {
  const account = { server: parseServer(address), email: email.trim() };
  const urls = serverUrls(account.server);

  await requestAccess(urls);
  await loadSdk();

  const { kdf, salt, login } = await logIn(urls, account.email, password);
  const profile = await fetchProfile(urls, login.accessToken);
  const userKey = PureCrypto.decrypt_user_key_with_master_password(profile.key, password, salt, kdf);

  await currentSession.setValue({
    account,
    accessToken: login.accessToken,
    refreshToken: login.refreshToken,
    expiresAt: login.expiresAt,
    userKey: btoa(String.fromCharCode(...userKey)),
    kdf,
    cryptoState: login.wrappedAccountCryptoState ?? { V1: { private_key: login.userKeyWrappedUserPrivateKey as EncString } },
  });
}

/** An access token that is good for at least another minute. An expired one is replaced in the stored session. */
export async function validAccessToken(session: Session): Promise<string> {
  if (session.expiresAt - Date.now() > 60_000) {
    return session.accessToken;
  }

  if (session.refreshToken === undefined) {
    throw new Error("The session has ended. Sign out and sign in again.");
  }

  const token = await refreshToken(serverUrls(session.account.server), session.refreshToken);

  await currentSession.setValue({
    ...session,
    accessToken: token.access_token,
    refreshToken: token.refresh_token ?? session.refreshToken,
    expiresAt: Date.now() + token.expires_in * 1000,
  });

  return token.access_token;
}

async function logIn(urls: ServerUrls, email: string, password: string) {
  using client = createClient(urls);
  using auth = client.auth();
  using loginClient = auth.login();

  try {
    const prelogin = await loginClient.get_password_prelogin(email);
    const { Authenticated: login } = await loginClient.login_via_password({
      loginRequest: {
        clientId: "browser",
        device: {
          deviceType: "ChromeExtension",
          deviceIdentifier: await deviceId.getValue(),
          deviceName: "chrome",
          devicePushToken: undefined,
        },
      },
      email,
      password,
      preloginResponse: prelogin,
    });

    return { kdf: prelogin.kdf, salt: prelogin.salt, login };
  }
  catch (error) {
    throw new Error(loginErrorMessage(error, urls), { cause: error });
  }
}

function loginErrorMessage(error: unknown, urls: ServerUrls): string {
  if (isPasswordPreloginError(error)) {
    return `There is no Bitwarden server at ${new URL(urls.identity).host}, or it can't be reached.`;
  }

  if (isPasswordLoginError(error) && error.variant === "InvalidUsernameOrPassword") {
    return "The email or the master password is wrong.";
  }

  // The SDK can't read the refusals of Vaultwarden, a wrong password included, so there is no telling them apart.
  return "The server refused to sign you in. Check the email and the master password. Two-step login is not supported yet.";
}
