import type { ServerUrls } from "./server";
import { init_sdk, LogLevel, ManagedSettingsClient, PasswordManagerClient } from "@bitwarden/sdk-internal";
import * as bindings from "@bitwarden/sdk-internal/bitwarden_wasm_internal_bg.js";
import wasmUrl from "@bitwarden/sdk-internal/bitwarden_wasm_internal_bg.wasm?url";

/**
 * The version of Bitwarden's own extension that this one is compatible with.
 *
 * Servers refuse clients that send none, and hold back items that a version is too old to read.
 */
export const clientVersion = "2026.11.2";

let loading: Promise<void> | undefined;

/** Load the WebAssembly module of the SDK. Nothing of the SDK works before that. */
export function loadSdk(): Promise<void> {
  loading ??= instantiate();

  return loading;
}

async function instantiate() {
  const { instance } = await WebAssembly.instantiateStreaming(fetch(wasmUrl), {
    "./bitwarden_wasm_internal_bg.js": bindings as unknown as WebAssembly.ModuleImports,
  });

  bindings.__wbg_set_wasm(instance.exports);
  init_sdk(LogLevel.Warn);
}

/**
 * A client of the SDK for one server.
 *
 *
It holds memory of the WebAssembly module until `free` is called.
 */
export function createClient(urls: ServerUrls): PasswordManagerClient {
  return new PasswordManagerClient(
    { get_access_token: async () => undefined },
    {
      apiUrl: urls.api,
      identityUrl: urls.identity,
      deviceType: "ChromeExtension",
      bitwardenClientVersion: clientVersion,
    },
    new ManagedSettingsClient(),
  );
}
