import { useId, type ReactNode } from "react";
import { HotkeysProvider } from "@tanstack/react-hotkeys";

/**
 * Suspends the page's hotkeys while its children are mounted. Wrap the body
 * of a modal or drawer: Mantine unmounts it when the overlay closes.
 */
export function HotkeyScope({ children }: { children: ReactNode }) {
  return (
    <HotkeysProvider scope={useId()} exclusive>
      {children}
    </HotkeysProvider>
  );
}
