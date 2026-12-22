/** What to fill into a page. A page rarely asks for all of it at once. */
export interface Credentials {
  username: string | undefined;
  password: string | undefined;

  /** The current one-time code. */
  code: string | undefined;
}

/**
 * Fill the login form of the document this runs in, and return whether there was anything to fill.
 *
 * The browser sends the source of this function to the page, so it can't use
 * anything from outside of its body.
 *
 * It does nothing in a document that is not of `origin`. That is a frame of
 * another website, or a page that was opened in the tab in the meantime.
 */
export function fillForm(origin: string, { username, password, code }: Credentials): boolean {
  if (window.origin !== origin) {
    return false;
  }

  const describes = (input: HTMLInputElement, pattern: RegExp) => pattern.test([input.autocomplete, input.type, input.name, input.id].join(" "));

  const inputs = [...document.querySelectorAll("input")]
    .filter(input => ["text", "email", "tel", "number", "password"].includes(input.type))
    .filter(input => !input.disabled && !input.readOnly && input.checkVisibility({ visibilityProperty: true }));

  // Some websites have a box for every digit of the code.
  const digitInputs = inputs.filter(input => input.maxLength === 1);
  const codeInputs = inputs.filter(input => describes(input, /one-?time|otp|2fa|mfa|two-?factor|(?:verification|security|auth\w*)[-_]?code/i));
  const loginInputs = inputs.filter(input => !digitInputs.includes(input) && !codeInputs.includes(input));

  const passwordInputs = loginInputs.filter(input => input.type === "password");
  const passwordInput = passwordInputs.find(input => !input.autocomplete.includes("new-password")) ?? passwordInputs[0];

  // The username is above the password in the same form. Without a password it can be anywhere,
  // because some websites ask for the username first and for the password on the next page.
  const textInputs = loginInputs
    .slice(0, passwordInput && loginInputs.indexOf(passwordInput))
    .filter(input => !["number", "password"].includes(input.type) && (!passwordInput || input.form === passwordInput.form));

  const usernameInput = textInputs.find(input => describes(input, /user|e-?mail|login/i)) ?? (passwordInput && textInputs.at(-1));

  const fill = (input: HTMLInputElement | undefined, value: string | undefined) => {
    if (input === undefined || value === undefined) {
      return false;
    }

    // The scripts of the page only notice the new value by the events.
    input.focus();
    input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));

    return true;
  };

  const filled = [fill(usernameInput, username), fill(passwordInput, password)];

  if (code !== undefined && digitInputs.length === code.length) {
    filled.push(...digitInputs.map((input, index) => fill(input, code[index])));
  }
  else {
    filled.push(fill(codeInputs[0], code));
  }

  return filled.includes(true);
}
