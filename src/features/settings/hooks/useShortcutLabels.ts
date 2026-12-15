import {
  useAppHotkeys,
  useFormatForAria,
  useFormatForDisplay,
  type AppHotkeyId,
} from "@tanstack/react-hotkeys";

/**
 * The label of a shortcut's current key, or null when it's unset, and its
 * `aria-keyshortcuts` value.
 */
export function useShortcutLabels(id: AppHotkeyId) {
  const { hotkey } = useAppHotkeys()[id];
  const formatForDisplay = useFormatForDisplay();
  const formatForAria = useFormatForAria();
  return {
    label: hotkey ? formatForDisplay(hotkey) : null,
    aria: formatForAria(hotkey),
  };
}
