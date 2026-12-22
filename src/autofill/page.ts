import type { Credentials } from "./form";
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

/** Fill what a page asks for. The form is not submitted. */
export async function fillPage(page: Page, credentials: Credentials): Promise<void> {
  const frames = await browser.scripting.executeScript({
    target: { tabId: page.tabId, allFrames: true },
    func: fillForm,
    args: [new URL(page.url).origin, credentials],
  });

  if (!frames.some(frame => frame.result)) {
    throw new Error("There is nothing to fill on this page.");
  }
}
