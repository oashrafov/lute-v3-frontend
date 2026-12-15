import { IconFocus2 } from "@tabler/icons-react";
import { ModeSwitch } from "../ModeSwitch/ModeSwitch";
import { useView } from "#book/hooks/useView";
import { ShortcutHint } from "#common/ShortcutHint/ShortcutHint";
import { useShortcutLabels } from "#settings/hooks/useShortcutLabels";

export function FocusSwitch() {
  const { view, toggleFocus } = useView();
  const { aria } = useShortcutLabels("hotkey_ToggleFocus");

  return (
    <ShortcutHint id="hotkey_ToggleFocus">
      <ModeSwitch
        label="Focus mode"
        icon={IconFocus2}
        checked={view === "focus"}
        onChange={toggleFocus}
        aria-keyshortcuts={aria}
      />
    </ShortcutHint>
  );
}
