import type { CipherView } from "@bitwarden/sdk-internal";
import { FieldType } from "@bitwarden/sdk-internal";

export interface ItemField {
  label: string;
  value: string;

  /** `totp` is a secret too: the key that one-time codes are made from. */
  kind: "text" | "secret" | "totp";
}

type Section = "login" | "card" | "identity" | "sshKey" | "bankAccount" | "passport" | "driversLicense";
type Labels = { [S in Section]: Partial<Record<keyof NonNullable<CipherView[S]>, string>> };

/** The fields of each kind of item, in the order they are shown in. */
const labels: Labels = {
  login: { username: "Username", password: "Password", totp: "One-time code" },
  card: {
    cardholderName: "Name on card",
    brand: "Brand",
    number: "Number",
    expMonth: "Expiration month",
    expYear: "Expiration year",
    code: "Security code",
  },
  identity: {
    title: "Title",
    firstName: "First name",
    middleName: "Middle name",
    lastName: "Last name",
    username: "Username",
    company: "Company",
    email: "Email",
    phone: "Phone",
    ssn: "Social security number",
    passportNumber: "Passport number",
    licenseNumber: "License number",
    address1: "Address",
    address2: "Address, line 2",
    address3: "Address, line 3",
    city: "City",
    state: "State",
    postalCode: "Postal code",
    country: "Country",
  },
  sshKey: { publicKey: "Public key", fingerprint: "Fingerprint", privateKey: "Private key" },
  bankAccount: {
    bankName: "Bank",
    nameOnAccount: "Name on account",
    accountType: "Account type",
    accountNumber: "Account number",
    routingNumber: "Routing number",
    branchNumber: "Branch number",
    pin: "PIN",
    swiftCode: "SWIFT code",
    iban: "IBAN",
    bankContactPhone: "Bank phone",
  },
  passport: {
    surname: "Surname",
    givenName: "Given name",
    dateOfBirth: "Date of birth",
    sex: "Sex",
    birthPlace: "Place of birth",
    nationality: "Nationality",
    issuingCountry: "Issuing country",
    passportNumber: "Passport number",
    passportType: "Passport type",
    nationalIdentificationNumber: "National identification number",
    issuingAuthority: "Issuing authority",
    issueDate: "Issue date",
    expirationDate: "Expiration date",
  },
  driversLicense: {
    firstName: "First name",
    middleName: "Middle name",
    lastName: "Last name",
    dateOfBirth: "Date of birth",
    licenseNumber: "License number",
    issuingCountry: "Issuing country",
    issuingState: "Issuing state",
    issueDate: "Issue date",
    expirationDate: "Expiration date",
    issuingAuthority: "Issuing authority",
    licenseClass: "License class",
  },
};

const secrets = new Set([
  "password",
  "number",
  "code",
  "ssn",
  "passportNumber",
  "licenseNumber",
  "nationalIdentificationNumber",
  "privateKey",
  "accountNumber",
  "iban",
  "pin",
]);

function kindOf(key: string): ItemField["kind"] {
  if (key === "totp") {
    return "totp";
  }

  return secrets.has(key) ? "secret" : "text";
}

/** Everything to show about an item, without the fields that are empty. */
export function fieldsOf(item: CipherView): ItemField[] {
  const own = Object.entries(labels).flatMap(([section, labels]) => {
    const values = (item[section as Section] ?? {}) as Record<string, string | undefined>;

    return Object.entries(labels).map(([key, label]) => ({ label, value: values[key], kind: kindOf(key) }));
  });

  const websites = (item.login?.uris ?? []).map(({ uri }) => ({ label: "Website", value: uri, kind: "text" }));

  const custom = (item.fields ?? []).map(({ name, value, type }) => ({
    label: name ?? "",
    value,
    kind: type === FieldType.Hidden ? "secret" : "text",
  }));

  const notes = { label: "Notes", value: item.notes, kind: "text" };

  return [...own, ...websites, ...custom, notes].filter((field): field is ItemField => !!field.value);
}
