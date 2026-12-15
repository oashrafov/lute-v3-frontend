import { ActionIcon, Center, Group } from "@mantine/core";
import { IconPalette } from "@tabler/icons-react";
import { useBookContext } from "#book/hooks/useBookContext";
import { ThemeSelect } from "#common/ThemeSelect/ThemeSelect";
import { ShortcutHint } from "#common/ShortcutHint/ShortcutHint";
import { useShortcutLabels } from "#settings/hooks/useShortcutLabels";

export function Actions() {
  const { drawer, themeForm } = useBookContext();
  const { aria } = useShortcutLabels("hotkey_NextTheme");
  return (
    <Center p={10}>
      <Group gap={5}>
        <ThemeSelect />
        <ShortcutHint id="hotkey_NextTheme">
          <ActionIcon
            onClick={() => {
              themeForm.toggle();
              drawer.close();
            }}
            size="lg"
            variant="subtle"
            aria-label="Theme"
            aria-keyshortcuts={aria}>
            <IconPalette size="90%" />
          </ActionIcon>
        </ShortcutHint>
      </Group>
    </Center>
  );
}
