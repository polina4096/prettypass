import type { LoginView } from "@bitwarden/sdk-internal";
import { browser } from "wxt/browser";
import { fillForm } from "./form";

/** A website that is open in a tab. */
export interface Page {
  tabId: number;
  url: string;
}

/** The website in the current tab. `undefined` when there is something else, such as the settings of the browser. */
export async function currentPage(): Promise<Page | undefined> {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });

  if (tab?.id === undefined || !tab.url?.startsWith("http")) {
    return undefined;
  }

  return { tabId: tab.id, url: tab.url };
}

/** Fill a login into the form of a page. It is not submitted. */
export async function fillPage(page: Page, login: LoginView): Promise<void> {
  const frames = await browser.scripting.executeScript({
    target: { tabId: page.tabId, allFrames: true },
    func: fillForm,

    // `null` is for what is missing, because `undefined` can't be sent to a page.
    args: [new URL(page.url).origin, login.username ?? null, login.password ?? null],
  });

  if (!frames.some(frame => frame.result)) {
    throw new Error("There is no login form on this page.");
  }
}
