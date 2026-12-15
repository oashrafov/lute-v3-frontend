import { IconHighlight } from "@tabler/icons-react";
import { ModeSwitch } from "../ModeSwitch/ModeSwitch";
import { handleSetHighlights } from "#helpers/page";
import { getFromLocalStorage } from "#helpers/general";
import { ShortcutHint } from "#common/ShortcutHint/ShortcutHint";
import { useShortcutLabels } from "#settings/hooks/useShortcutLabels";

export function HighlightsSwitch() {
  const { aria } = useShortcutLabels("hotkey_ToggleHighlight");
  return (
    <ShortcutHint id="hotkey_ToggleHighlight">
      <ModeSwitch
        label="Highlights"
        icon={IconHighlight}
        id="highlightsSwitch"
        defaultChecked={getFromLocalStorage("Lute.highlights", true)}
        onChange={(e) => handleSetHighlights(e.currentTarget.checked)}
        aria-keyshortcuts={aria}
      />
    </ShortcutHint>
  );
}
