import {
  detectPlatform,
  normalizeHotkey,
  parseHotkey,
  validateHotkey,
  type Hotkey,
  type HotkeyChord,
  type HotkeyPlatform,
  type RecordedKeyPresses,
} from "@tanstack/react-hotkeys";

// Lute stores a shortcut as the pressed modifiers and the physical key
// (`KeyboardEvent.code`), joined by "+": "Digit1", "shift+KeyT",
// "ctrl+Enter". A sequence is its steps joined by spaces: "KeyG KeyG".
// The server-rendered Lute UI reads the same settings, so they keep this
// format, and the app converts them to and from TanStack hotkeys.
//
// Lute used to store the lowercased `KeyboardEvent.key` instead ("1",
// "shift+t", "escape"; see LuteOrg/lute-v3#541), and still accepts those, so
// the app reads them too. It writes only the code format.

const LUTE_MODIFIERS = ["ctrl", "shift", "alt", "meta"] as const;
type LuteModifier = (typeof LUTE_MODIFIERS)[number];

const MODIFIER_NAMES: Record<LuteModifier, string> = {
  ctrl: "Control",
  shift: "Shift",
  alt: "Alt",
  meta: "Meta",
};

/** Keys whose `KeyboardEvent.code` is also their hotkey name. */
const NAMED_KEYS = new Set([
  "Enter",
  "Escape",
  "Space",
  "Tab",
  "Backspace",
  "Delete",
  "Insert",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "Home",
  "End",
  "PageUp",
  "PageDown",
  "CapsLock",
  "ContextMenu",
  "Help",
  "NumLock",
  "ScrollLock",
  "Pause",
  ...Array.from({ length: 24 }, (_, i) => `F${i + 1}`),
]);

/**
 * The hotkey key for a key code. Letters and digits are bound to the
 * character, which also matches on other keyboard layouts (TanStack falls back
 * to the key's position); other keys that have no name are bound to their
 * position, as Lute stored them.
 */
function keyFromCode(code: string) {
  const letter = /^Key([A-Z])$/.exec(code);
  if (letter) return letter[1];
  const digit = /^Digit(\d)$/.exec(code);
  if (digit) return digit[1];
  if (NAMED_KEYS.has(code)) return code;
  return `[${code}]`;
}

/**
 * The hotkey key for a key as legacy Lute stored it (the lowercased
 * `KeyboardEvent.key`), or null if it has none.
 */
function keyFromLegacyKey(key: string) {
  if (key === "space") return "Space";
  if ([...key].length === 1) return key.toUpperCase();
  for (const name of NAMED_KEYS) {
    if (name.toLowerCase() === key) return name;
  }
  return null;
}

/** Whether a stored key is a `KeyboardEvent.code`, such as "KeyT". */
function isKeyCode(value: string) {
  return /^[A-Z][A-Za-z0-9]*$/.test(value);
}

/** The key code Lute stores for a hotkey key, or null if it has none. */
function codeFromKey(key: string) {
  if (/^[A-Z]$/.test(key)) return `Key${key}`;
  if (/^\d$/.test(key)) return `Digit${key}`;
  if (NAMED_KEYS.has(key)) return key;
  return null;
}

function chordFromLuteStep(step: string, platform: HotkeyPlatform) {
  const parts = step.split("+");
  const stored = parts.pop();
  if (!stored) return null;
  const key = isKeyCode(stored)
    ? keyFromCode(stored)
    : keyFromLegacyKey(stored);
  if (key === null) return null;
  const modifiers: string[] = [];
  for (const part of parts) {
    const modifier = MODIFIER_NAMES[part.toLowerCase() as LuteModifier];
    if (!modifier) return null;
    modifiers.push(modifier);
  }
  const chord = [...modifiers, key].join("+");
  try {
    // Turns Control (Command on macOS) into Mod and orders the modifiers.
    return normalizeHotkey(chord, platform);
  } catch {
    // It throws on a key it can't parse.
    return null;
  }
}

/**
 * A hotkey from a shortcut as Lute stores it, or null if it's unset or
 * invalid.
 */
export function fromLuteKey(
  value: string | null | undefined,
  platform: HotkeyPlatform = detectPlatform()
): Hotkey | null {
  const steps = value?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (steps.length === 0) return null;
  const chords = steps.map((step) => chordFromLuteStep(step, platform));
  if (chords.some((chord) => chord === null)) {
    console.warn(`Ignoring the invalid shortcut "${value}".`);
    return null;
  }
  const hotkey = chords.length === 1 ? chords[0]! : (chords as HotkeyChord[]);
  if (!validateHotkey(hotkey).valid) {
    console.warn(`Ignoring the invalid shortcut "${value}".`);
    return null;
  }
  return hotkey;
}

function luteStepFromChord(chord: HotkeyChord, platform: HotkeyPlatform) {
  const parsed = parseHotkey(chord, platform);
  const code = parsed.code ?? codeFromKey(parsed.key);
  if (code === null) return null;
  const modifiers = LUTE_MODIFIERS.filter((modifier) => parsed[modifier]);
  return [...modifiers, code].join("+");
}

function stepsOf(hotkey: Hotkey): readonly HotkeyChord[] {
  return typeof hotkey === "string" ? [hotkey] : hotkey;
}

/**
 * A hotkey in the format Lute stores, or null if it can't be stored: a symbol
 * key that isn't bound to its position (see `bindSymbolsToPosition`).
 */
export function toLuteKey(
  hotkey: Hotkey | null,
  platform: HotkeyPlatform = detectPlatform()
): string | null {
  if (hotkey === null) return null;
  const steps = stepsOf(hotkey).map((chord) =>
    luteStepFromChord(chord, platform)
  );
  if (steps.some((step) => step === null)) return null;
  return steps.join(" ");
}

/**
 * A recorded hotkey with each symbol key (such as "?") bound to the position
 * of the key that typed it, which is what Lute can store. Other keys are
 * unchanged.
 */
export function bindSymbolsToPosition(
  hotkey: Hotkey,
  recordedWith: RecordedKeyPresses,
  platform: HotkeyPlatform = detectPlatform()
): Hotkey {
  const events = recordedWith.events ?? [recordedWith.event];
  const chords = stepsOf(hotkey).map((chord, i) => {
    const event = events[i];
    if (!event || luteStepFromChord(chord, platform) !== null) return chord;
    const modifiers = LUTE_MODIFIERS.filter(
      (modifier) => event[`${modifier}Key`]
    ).map((modifier) => MODIFIER_NAMES[modifier]);
    return normalizeHotkey(
      [...modifiers, `[${event.code}]`].join("+"),
      platform
    );
  });
  return typeof hotkey === "string" ? chords[0] : chords;
}
