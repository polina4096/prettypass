import type { Element } from "solid-js";
import { OverlayScrollbars } from "overlayscrollbars";
import { onSettled } from "solid-js";

import "overlayscrollbars/overlayscrollbars.css";
import "./ScrollArea.css";

/**
 * A column that scrolls when it does not fit, with a scrollbar like the one of macOS.
 *
 * The scrollbar lies over the content and is only there while it is used. `ref` hands over the element that scrolls.
 */
export function ScrollArea(props: {
  ref?: (viewport: HTMLDivElement) => void;
  onScroll?: () => void;
  children: Element;
}) {
  let host!: HTMLDivElement;
  let viewport!: HTMLDivElement;

  onSettled(() => {
    const scrollbars = OverlayScrollbars({ target: host, elements: { viewport } }, {
      scrollbars: { theme: "scrollbar", autoHide: "scroll", autoHideDelay: 800, clickScroll: true },
    });

    return () => scrollbars.destroy();
  });

  return (
    <div ref={host} class="min-h-0 flex flex-col" data-overlayscrollbars-initialize>
      <div
        ref={(element) => {
          viewport = element;
          props.ref?.(element);
        }}
        class="min-h-0 overflow-y-auto"
        onScroll={() => props.onScroll?.()}
        data-overlayscrollbars-initialize
      >
        {props.children}
      </div>
    </div>
  );
}
