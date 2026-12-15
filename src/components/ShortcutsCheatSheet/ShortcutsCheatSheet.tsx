import { Link } from "@tanstack/react-router";
import {
  Anchor,
  Group,
  Kbd,
  Modal,
  SimpleGrid,
  Stack,
  Switch,
  Table,
  Text,
  Title,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  useHotkey,
  useHotkeyHintMode,
  type AppHotkeyId,
} from "@tanstack/react-hotkeys";
import { HotkeyScope } from "#common/HotkeyScope/HotkeyScope";
import { useGroupedAppHotkeys } from "#settings/hooks/useGroupedAppHotkeys";
import { useShortcutLabels } from "#settings/hooks/useShortcutLabels";

const OPEN_KEY = "?";
const meta = { name: "Show keyboard shortcuts" };

/** Lists every shortcut. "?" opens it from any page. */
export function ShortcutsCheatSheet() {
  const [opened, { open, close }] = useDisclosure(false);
  useHotkey(OPEN_KEY, open, { meta });

  return (
    <Modal
      opened={opened}
      onClose={close}
      size="xl"
      title="Keyboard shortcuts"
      styles={{ title: { fontWeight: 700 } }}>
      <HotkeyScope>
        <CheatSheetBody onClose={close} />
      </HotkeyScope>
    </Modal>
  );
}

function CheatSheetBody({ onClose }: { onClose: () => void }) {
  const groups = useGroupedAppHotkeys();
  const [hintMode, setHintMode] = useHotkeyHintMode();
  // The page's "?" is suspended while this is open: "?" closes it instead.
  useHotkey(OPEN_KEY, onClose, { meta });

  return (
    <Stack>
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
        {groups.map(([group, items]) => (
          <Stack key={group} gap={4}>
            <Title order={5}>{group}</Title>
            <Table verticalSpacing={2} fz="sm">
              <Table.Tbody>
                {items.map(({ appHotkey }) => (
                  <Table.Tr key={appHotkey.id}>
                    <Table.Td>{appHotkey.meta?.name}</Table.Td>
                    <Table.Td ta="end">
                      <ShortcutKey id={appHotkey.id} />
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Stack>
        ))}
      </SimpleGrid>

      <Group justify="space-between">
        <Switch
          label="Show shortcut hints on buttons"
          checked={hintMode === "active"}
          onChange={(e) =>
            setHintMode(e.currentTarget.checked ? "active" : "matching")
          }
        />
        <Text size="sm">
          Press <Kbd>{OPEN_KEY}</Kbd> to open this list.{" "}
          <Anchor component={Link} to="/settings/shortcuts" onClick={onClose}>
            Change shortcuts
          </Anchor>
        </Text>
      </Group>
    </Stack>
  );
}

function ShortcutKey({ id }: { id: AppHotkeyId }) {
  const { label } = useShortcutLabels(id);
  return label ? (
    <Kbd dir="ltr">{label}</Kbd>
  ) : (
    <Text span size="xs" c="dimmed">
      Unassigned
    </Text>
  );
}
