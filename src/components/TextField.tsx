import { TextField as KobalteTextField } from "@kobalte/core/text-field";

/** A line of text to type into, with its label above it. A form reads it by its `name`. */
export function TextField(props: {
  name: string;
  label: string;
  defaultValue?: string;
  type?: "text" | "email" | "password";
  placeholder?: string;
  autofocus?: boolean;
}) {
  return (
    <KobalteTextField class="flex flex-col gap-1" name={props.name} defaultValue={props.defaultValue} required>
      <KobalteTextField.Label class="text-[12px] text-detail">{props.label}</KobalteTextField.Label>
      <KobalteTextField.Input
        class="h-9 border border-faint rounded-md border-solid bg-transparent px-2.5 focus:border-accent placeholder:text-detail focus-visible:outline-none"
        type={props.type ?? "text"}
        placeholder={props.placeholder}
        autofocus={props.autofocus}
        spellcheck={false}
      />
    </KobalteTextField>
  );
}
