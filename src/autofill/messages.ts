import type { Credentials } from "./form";
import { defineExtensionMessaging } from "@webext-core/messaging";

/** A login as it is shown on a page, without its secrets. */
export interface Suggestion {
  id: string;
  name: string;
  username: string;
  hasCode: boolean;
}

/** What a page can ask the background for. It only gets the logins that are for its own address. */
interface Messages {
  getSuggestions: () => Suggestion[];
  getCredentials: (id: string) => Credentials;
}

export const { sendMessage, onMessage } = defineExtensionMessaging<Messages>();
