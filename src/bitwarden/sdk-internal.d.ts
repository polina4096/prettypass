// The package only declares types for its main file. This one it loads the WebAssembly module with.
declare module "@bitwarden/sdk-internal/bitwarden_wasm_internal_bg.js" {
  export function __wbg_set_wasm(wasm: WebAssembly.Exports): void;
}
