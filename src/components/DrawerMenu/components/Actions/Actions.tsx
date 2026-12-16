import { useQuery } from "@tanstack/react-query";
import { ActionIcon, Center, Group } from "@mantine/core";
import { IconCards, IconPalette } from "@tabler/icons-react";
import { useBookContext } from "#book/hooks/useBookContext";
import { ThemeSelect } from "#common/ThemeSelect/ThemeSelect";
import { ShortcutHint } from "#common/ShortcutHint/ShortcutHint";
import { useShortcutLabels } from "#settings/hooks/useShortcutLabels";
import { query as settingsQuery } from "#settings/api/queries";
import { useSendToAnki } from "#anki/hooks/useSendToAnki";
import { getSelectedTerms } from "#helpers/text";

export function Actions() {
  const { drawer, themeForm } = useBookContext();
  const { aria } = useShortcutLabels("hotkey_NextTheme");
  const { aria: ankiAria } = useShortcutLabels("hotkey_PostTermsToAnki");
  const { data: settings } = useQuery(settingsQuery.settings());
  const sendToAnki = useSendToAnki();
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
        {settings?.useAnkiconnect && (
          <ShortcutHint id="hotkey_PostTermsToAnki">
            <ActionIcon
              onClick={() => {
                const terms = getSelectedTerms();
                if (terms.length) sendToAnki.mutate(terms);
                drawer.close();
              }}
              loading={sendToAnki.isPending}
              size="lg"
              variant="subtle"
              aria-label="Create Anki cards for the selected terms"
              aria-keyshortcuts={ankiAria}>
              <IconCards size="90%" />
            </ActionIcon>
          </ShortcutHint>
        )}
      </Group>
    </Center>
  );
}
