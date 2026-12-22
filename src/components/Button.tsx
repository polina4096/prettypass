import type { VariantProps } from "class-variance-authority";
import type { ComponentProps } from "solid-js";
import { Button as KobalteButton } from "@kobalte/core/button";
import { cva } from "class-variance-authority";
import { omit } from "solid-js";

const button = cva(
  "m-0 cursor-pointer select-none border-none transition-colors duration-100 disabled:cursor-default disabled:opacity-60",
  {
    variants: {
      intent: {
        primary: "h-9 rounded-md bg-accent px-3 text-on-accent font-medium",
        quiet: "bg-transparent p-0 text-detail hover:text-text",
      },
    },
    defaultVariants: {
      intent: "primary",
    },
  },
);

export function Button(props: Omit<ComponentProps<typeof KobalteButton>, "class"> & VariantProps<typeof button>) {
  return <KobalteButton class={button({ intent: props.intent })} {...omit(props, "intent")} />;
}
