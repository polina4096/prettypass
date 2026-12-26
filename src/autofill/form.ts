/** What to fill into a page. A page rarely asks for all of it at once. */
export interface Credentials {
  username: string | undefined;
  password: string | undefined;

  /** The current one-time code. */
  code: string | undefined;
}

/** The fields of a page that a login is filled into. */
export interface LoginInputs {
  username: HTMLInputElement | undefined;
  password: HTMLInputElement | undefined;

  /** More than one when there is a box for every digit of the code. */
  code: HTMLInputElement[];
}

export function findLoginInputs(): LoginInputs {
  const inputs = [...document.querySelectorAll("input")]
    .filter(input => ["text", "email", "tel", "number", "password"].includes(input.type))
    .filter(input => !input.disabled && !input.readOnly && input.checkVisibility({ visibilityProperty: true }));

  const digitInputs = inputs.filter(input => input.maxLength === 1);
  const codeInputs = inputs.filter(input => describes(input, /one-?time|otp|2fa|mfa|two-?factor|(?:verification|security|auth\w*)[-_]?code/i));
  const loginInputs = inputs.filter(input => !digitInputs.includes(input) && !codeInputs.includes(input));

  const passwordInputs = loginInputs.filter(input => input.type === "password");
  const password = passwordInputs.find(input => !input.autocomplete.includes("new-password")) ?? passwordInputs[0];

  // The username is above the password in the same form. Without a password it can be anywhere,
  // because some websites ask for the username first and for the password on the next page.
  const textInputs = loginInputs
    .slice(0, password && loginInputs.indexOf(password))
    .filter(input => !["number", "password"].includes(input.type) && (!password || input.form === password.form));

  return {
    username: textInputs.find(input => describes(input, /user|e-?mail|login/i)) ?? (password && textInputs.at(-1)),
    password,
    code: digitInputs.length > 1 ? digitInputs : codeInputs.slice(0, 1),
  };
}

/** Fill the login form of the document this runs in, and return whether there was anything to fill. */
export function fillForm(credentials: Credentials): boolean {
  const inputs = findLoginInputs();
  const filled = [fill(inputs.username, credentials.username), fill(inputs.password, credentials.password)];

  const code = inputs.code.length > 1 ? [...credentials.code ?? ""] : [credentials.code];

  if (code.length === inputs.code.length) {
    filled.push(...inputs.code.map((input, index) => fill(input, code[index])));
  }

  return filled.includes(true);
}

function describes(input: HTMLInputElement, pattern: RegExp): boolean {
  return pattern.test([input.autocomplete, input.type, input.name, input.id].join(" "));
}

function fill(input: HTMLInputElement | undefined, value: string | undefined): boolean {
  if (input === undefined || value === undefined) {
    return false;
  }

  // The scripts of the page only notice the new value by the events.
  input.focus();
  input.value = value;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));

  return true;
}
