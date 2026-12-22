/**
 * Fill the login form of the document this runs in, and return whether there was one.
 *
 * The browser sends the source of this function to the page, so it can't use
 * anything from outside of its body.
 *
 * It does nothing in a document that is not of `origin`. That is a frame of
 * another website, or a page that was opened in the tab in the meantime.
 */
export function fillForm(origin: string, username: string | null, password: string | null): boolean {
  if (window.origin !== origin) {
    return false;
  }

  const inputs = [...document.querySelectorAll("input")]
    .filter(input => !input.disabled && !input.readOnly && input.checkVisibility({ visibilityProperty: true }));

  const passwordInputs = inputs.filter(input => input.type === "password");
  const passwordInput = passwordInputs.find(input => !input.autocomplete.includes("new-password")) ?? passwordInputs[0];

  // The username is above the password in the same form. Without a password it can be anywhere,
  // because some websites ask for the username first and for the password on the next page.
  const textInputs = inputs
    .slice(0, passwordInput && inputs.indexOf(passwordInput))
    .filter(input => ["text", "email", "tel"].includes(input.type) && (!passwordInput || input.form === passwordInput.form));

  const namedInput = textInputs.find(({ autocomplete, type, name, id }) => /user|e-?mail|login/i.test([autocomplete, type, name, id].join(" ")));
  const usernameInput = namedInput ?? (passwordInput && textInputs.at(-1));

  const fill = (input: HTMLInputElement | undefined, value: string | null) => {
    if (input === undefined || value === null) {
      return false;
    }

    // The scripts of the page only notice the new value by the events.
    input.focus();
    input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));

    return true;
  };

  return [fill(usernameInput, username), fill(passwordInput, password)].includes(true);
}
