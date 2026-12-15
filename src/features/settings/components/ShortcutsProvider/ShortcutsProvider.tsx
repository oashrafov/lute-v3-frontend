import { useMemo, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  HotkeysProvider,
  type AppHotkeyBinding,
  type AppHotkeyId,
  type CustomHotkeys,
  type Hotkey,
  type HotkeyHintMode,
} from "@tanstack/react-hotkeys";
import { getFromLocalStorage, setLocalStorageItem } from "#helpers/general";
import { fromLuteKey, toLuteKey } from "#helpers/hotkeys";
import type { Shortcut } from "#api/types";
import { query } from "#settings/api/queries";
import { mutation } from "#settings/api/mutations";
import { appHotkeys } from "#settings/resources/appHotkeys";

function isAppHotkeyId(id: string): id is AppHotkeyId {
  return id in appHotkeys;
}

function asHotkey(binding: AppHotkeyBinding): Hotkey | null {
  // The catalog declares no per-platform hotkeys.
  return typeof binding === "string" || Array.isArray(binding)
    ? (binding as Hotkey)
    : null;
}

/** The saved keys that differ from the catalog's defaults. */
function getCustomHotkeys(shortcuts: Shortcut[]) {
  const custom: CustomHotkeys = {};
  for (const { id, key } of shortcuts) {
    if (!isAppHotkeyId(id)) continue;
    const defaultKey = toLuteKey(asHotkey(appHotkeys[id].defaultHotkey));
    // Compared as Lute stores them, so that "shift+KeyT" is the default
    // "Shift+T" whatever the platform.
    if ((key ?? null) !== defaultKey) {
      custom[id] = fromLuteKey(key);
    }
  }
  return custom;
}

/** The shortcuts whose effective key differs from the saved one. */
function getChangedKeys(shortcuts: Shortcut[], custom: CustomHotkeys) {
  const changed: Record<string, string | null> = {};
  for (const { id, key } of shortcuts) {
    if (!isAppHotkeyId(id)) continue;
    const hotkey =
      custom[id] !== undefined
        ? custom[id]
        : asHotkey(appHotkeys[id].defaultHotkey);
    // Leave a key the user didn't change as Lute stores it, even in a format
    // the app doesn't write (a legacy key) or can't read (shown unbound).
    if (JSON.stringify(hotkey) === JSON.stringify(fromLuteKey(key))) continue;
    const luteKey = toLuteKey(hotkey);
    if (hotkey !== null && luteKey === null) {
      // The recorder binds symbols to their position, so this shouldn't
      // happen.
      console.warn(`Can't save the shortcut ${String(hotkey)} for ${id}.`);
      continue;
    }
    if (luteKey !== (key ?? null)) {
      changed[id] = luteKey;
    }
  }
  return changed;
}

/**
 * Provides the app hotkeys, with the user's keys from Lute, and saves the
 * keys the user changes.
 */
export function ShortcutsProvider({ children }: { children: ReactNode }) {
  const { data: shortcuts } = useQuery(query.shortcuts());
  const { mutate: updateShortcuts } = mutation.useUpdateShortcuts();
  // Whether hints show on controls is a per-browser preference.
  const [hotkeyHintMode] = useState<HotkeyHintMode>(() =>
    getFromLocalStorage("Lute.hotkeyHintMode", "matching")
  );
  // Undefined while loading, which leaves the current keys alone.
  const customHotkeys = useMemo(
    () => shortcuts && getCustomHotkeys(shortcuts),
    [shortcuts]
  );

  function handleCustomHotkeysChange(custom: CustomHotkeys) {
    if (!shortcuts) return;
    const keys = getChangedKeys(shortcuts, custom);
    if (Object.keys(keys).length > 0) {
      updateShortcuts({ body: { keys } });
    }
  }

  return (
    <HotkeysProvider
      appHotkeys={appHotkeys}
      customHotkeys={customHotkeys}
      onCustomHotkeysChange={handleCustomHotkeysChange}
      hotkeyHintMode={hotkeyHintMode}
      onHotkeyHintModeChange={(mode) =>
        setLocalStorageItem("Lute.hotkeyHintMode", mode)
      }>
      {children}
    </HotkeysProvider>
  );
}
