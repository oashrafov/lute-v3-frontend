import { ActionIcon } from "@mantine/core";
import { IconEdit } from "@tabler/icons-react";
import { useActiveTermContext } from "#term/hooks/useActiveTermContext";
import { useView } from "#book/hooks/useView";
import { ShortcutHint } from "#common/ShortcutHint/ShortcutHint";
import { useShortcutLabels } from "#settings/hooks/useShortcutLabels";

export function EditButton() {
  const { clearActiveTerm } = useActiveTermContext();
  const { setView } = useView();
  const { aria } = useShortcutLabels("hotkey_EditPage");

  function handleClick() {
    clearActiveTerm();
    setView("edit");
  }

  return (
    <ShortcutHint id="hotkey_EditPage">
      <ActionIcon
        onClick={handleClick}
        size={24}
        p={0}
        variant="subtle"
        aria-label="Edit page"
        aria-keyshortcuts={aria}>
        <IconEdit size={22} />
      </ActionIcon>
    </ShortcutHint>
  );
}
