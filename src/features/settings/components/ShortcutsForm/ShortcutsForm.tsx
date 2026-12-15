import { useState } from "react";
import {
  ActionIcon,
  Button,
  Fieldset,
  Group,
  SimpleGrid,
  Stack,
  Text,
  Tooltip,
  rem,
} from "@mantine/core";
import { IconRestore, IconX } from "@tabler/icons-react";
import {
  useCustomHotkeys,
  useFormatForDisplay,
  useHotkeyRecorder,
  type Hotkey,
  type RecorderRejection,
  type RegisteredAppHotkeyListItem,
} from "@tanstack/react-hotkeys";
import { bindSymbolsToPosition, toLuteKey } from "#helpers/hotkeys";
import { useGroupedAppHotkeys } from "#settings/hooks/useGroupedAppHotkeys";
import { useShortcutLabels } from "#settings/hooks/useShortcutLabels";
import classes from "./ShortcutsForm.module.css";

const REJECTIONS: Partial<Record<RecorderRejection["reason"], string>> = {
  "alt-graph": "That key can't be used in a shortcut.",
  "missing-code": "That key can't be used in a shortcut.",
  "whitespace": "That key can't be used in a shortcut.",
};

function rejectionMessage(rejection: RecorderRejection) {
  if (rejection.message) return rejection.message;
  if (rejection.reason === "conflict") {
    const name = rejection.conflicts?.[0]?.registration.options.meta?.name;
    return name ? `Already used by "${name}".` : "That key is already used.";
  }
  return REJECTIONS[rejection.reason] ?? "That key can't be used.";
}

export function ShortcutsForm() {
  const groups = useGroupedAppHotkeys();

  return (
    <Stack>
      <Text size="sm">
        To change a shortcut, click its key and press the new key combination.
        For a sequence, press the keys one after another, then Enter. Escape
        cancels, and Backspace removes the shortcut. Changes are saved right
        away.
      </Text>
      <SimpleGrid cols={{ base: 1, md: 2, xl: 3 }}>
        {groups.map(([group, items]) => (
          <Fieldset
            key={group}
            legend={group}
            styles={{ legend: { fontSize: rem(20), fontWeight: 700 } }}>
            <Stack gap="xs">
              {items.map((item) => (
                <ShortcutRow key={item.appHotkey.id} item={item} />
              ))}
            </Stack>
          </Fieldset>
        ))}
      </SimpleGrid>
    </Stack>
  );
}

function ShortcutRow({ item }: { item: RegisteredAppHotkeyListItem }) {
  const { appHotkey, isCustom } = item;
  const { id } = appHotkey;
  const { label } = useShortcutLabels(id);
  const formatForDisplay = useFormatForDisplay();
  const { findConflicts, setCustomHotkey, resetCustomHotkey } =
    useCustomHotkeys();
  const [error, setError] = useState<string | null>(null);

  const recorder = useHotkeyRecorder({
    maxSteps: Infinity,
    // A single key is saved after a pause; Enter saves a sequence at once.
    idleTimeoutMs: 1000,
    // Other shortcuts mounted on the page, such as "?" for the list.
    detectConflicts: true,
    validate: (hotkey, context) => {
      // Lute stores keys by position, so symbols are bound to theirs.
      const bound = bindSymbolsToPosition(hotkey, context);
      if (toLuteKey(bound) === null) return "That key can't be saved.";
      // Every app hotkey, including the reader's, which aren't mounted here.
      const [conflict] = findConflicts(id, bound, context);
      return conflict
        ? `Already used by "${conflict.meta?.name ?? conflict.id}".`
        : true;
    },
    onReject: (rejection) => setError(rejectionMessage(rejection)),
    onRecord: (hotkey, context) => {
      setError(null);
      setCustomHotkey(id, bindSymbolsToPosition(hotkey, context), context);
    },
    onClear: () => {
      setError(null);
      setCustomHotkey(id, null);
    },
    onCancel: () => setError(null),
  });

  function recordingLabel() {
    if (recorder.steps.length === 0) return "Press keys…";
    return formatForDisplay(recorder.steps as Hotkey);
  }

  return (
    <Stack gap={2}>
      <Group justify="space-between" wrap="nowrap" gap="xs">
        <Text size="sm" id={`${id}-label`}>
          {appHotkey.meta?.name}
        </Text>
        <Group gap={4} wrap="nowrap">
          <Button
            size="compact-sm"
            variant={recorder.isRecording ? "light" : "default"}
            miw={rem(110)}
            aria-describedby={`${id}-label`}
            onClick={
              recorder.isRecording
                ? recorder.cancelRecording
                : recorder.startRecording
            }>
            {recorder.isRecording ? (
              recordingLabel()
            ) : label ? (
              <Text span size="sm" fw={600} dir="ltr">
                {label}
              </Text>
            ) : (
              <Text span size="xs" c="dimmed">
                Unassigned
              </Text>
            )}
          </Button>
          <Tooltip label="Remove the shortcut" openDelay={500}>
            <ActionIcon
              className={classes.action}
              variant="subtle"
              color="gray"
              aria-label={`Remove the shortcut for "${appHotkey.meta?.name}"`}
              disabled={!appHotkey.hotkey}
              onClick={() => {
                recorder.stopRecording();
                setError(null);
                setCustomHotkey(id, null);
              }}>
              <IconX size={16} />
            </ActionIcon>
          </Tooltip>
          <Tooltip label="Reset to the default" openDelay={500}>
            <ActionIcon
              className={classes.action}
              variant="subtle"
              color="gray"
              aria-label={`Reset the shortcut for "${appHotkey.meta?.name}"`}
              disabled={!isCustom}
              onClick={() => {
                recorder.stopRecording();
                setError(null);
                resetCustomHotkey(id);
              }}>
              <IconRestore size={16} />
            </ActionIcon>
          </Tooltip>
        </Group>
      </Group>
      {error && (
        <Text size="xs" c="red" role="alert">
          {error}
        </Text>
      )}
    </Stack>
  );
}
