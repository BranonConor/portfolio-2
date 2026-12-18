"use client";

import { useEffect } from "react";
import { ARTWORK_SELECTOR } from "@/lib/artworkDrag";

/**
 * Stops artwork from being picked up and dragged around the page like a ghost
 * of itself: images, the nav cartridges, logos, and links that hold artwork
 * (the drag starts on the link, not on the picture inside it).
 *
 * Chrome and Safari are already covered by the global `-webkit-user-drag`
 * rule in the theme. Firefox ignores that, so this cancels the same drags in
 * script. It only ever cancels `dragstart`, so clicks, keyboard use, touch
 * scrolling, text selection and plain text links are untouched. Add
 * `draggable="true"` to anything that is meant to be dragged.
 */
export function PreventArtworkDrag() {
  useEffect(() => {
    const onDragStart = (event: DragEvent) => {
      const { target } = event;
      // Dragging selected text reports a text node: leave that alone.
      if (!(target instanceof Element)) return;
      if (target.closest('[draggable="true"]')) return;

      const link = target.closest("a[href]");
      if (target.matches(ARTWORK_SELECTOR) || link?.querySelector(ARTWORK_SELECTOR)) {
        event.preventDefault();
      }
    };

    document.addEventListener("dragstart", onDragStart, true);
    return () => document.removeEventListener("dragstart", onDragStart, true);
  }, []);

  return null;
}
