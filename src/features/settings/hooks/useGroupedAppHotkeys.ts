import { useAppHotkeyList } from "@tanstack/react-hotkeys";

type Item = ReturnType<typeof useAppHotkeyList>[number];

/** The app hotkeys by their group, in the catalog's order. */
export function useGroupedAppHotkeys() {
  const groups = new Map<string, Item[]>();
  for (const item of useAppHotkeyList()) {
    const group = item.appHotkey.meta?.group ?? "Other";
    groups.set(group, [...(groups.get(group) ?? []), item]);
  }
  return [...groups];
}
