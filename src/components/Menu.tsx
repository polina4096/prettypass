import type { Element } from "solid-js";
import { DropdownMenu } from "@kobalte/core/dropdown-menu";

/** A menu that drops from a button with three dots. `label` says what it is for, for a screen reader. */
export function Menu(props: { label: string; children: Element }) {
  return (
    <DropdownMenu placement="bottom-end" gutter={4}>
      <DropdownMenu.Trigger
        class="m-0 flex cursor-pointer border-none bg-transparent p-1 text-detail transition-colors duration-100 data-[expanded]:text-text hover:text-text"
        aria-label={props.label}
      >
        <div class="i-lucide-ellipsis-vertical text-[16px]" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content class="min-w-28 border border-faint rounded-md border-solid bg-bg p-1 shadow-lg outline-none">
          {props.children}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu>
  );
}

export function MenuItem(props: { children: Element; onSelect: () => void }) {
  return (
    <DropdownMenu.Item
      class="cursor-pointer select-none rounded px-2 py-1 outline-none data-[highlighted]:bg-hover"
      onSelect={() => props.onSelect()}
    >
      {props.children}
    </DropdownMenu.Item>
  );
}
