import type { ReactNode } from "react";
import { Indicator } from "@mantine/core";
import {
  useAppHotkeys,
  useHotkeyHint,
  type AppHotkeyId,
} from "@tanstack/react-hotkeys";
import { useShortcutLabels } from "#settings/hooks/useShortcutLabels";

interface ShortcutHint {
  /** The shortcut that does what the control does. */
  id: AppHotkeyId;
  children: ReactNode;
}

/**
 * Shows a shortcut's key on a control while the hint can show: while one of
 * its modifiers is held, or always when hints are turned on in the shortcuts
 * list.
 */
export function ShortcutHint({ id, children }: ShortcutHint) {
  const visible = useHotkeyHint(useAppHotkeys()[id]);
  const { label } = useShortcutLabels(id);

  return (
    <Indicator
      inline
      disabled={!visible || !label}
      label={<span dir="ltr">{label}</span>}
      size={16}
      color="dark"
      position="bottom-end"
      styles={{ indicator: { fontSize: 10, paddingInline: 4 } }}>
      {children}
    </Indicator>
  );
}
