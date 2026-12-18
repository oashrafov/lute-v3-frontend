import { Paper, rem, Text } from "@mantine/core";
import { HotkeyScope } from "#common/HotkeyScope/HotkeyScope";

export const appInfo = {
  modal: "about",
  title: "About Lute",
  innerProps: "",
  styles: {
    title: { fontWeight: 500 },
    content: { overflow: "unset", padding: rem(8) },
    body: { width: "max-content" },
  },
};

export const deleteBookConfirm = (name: string, onConfirm: () => void) => ({
  title: "Delete book",
  children: (
    <HotkeyScope>
      <Text size="sm">
        Are you sure you want to delete{" "}
        <Text component="span" fw="bold">
          {`"${name}"`}
        </Text>
      </Text>
    </HotkeyScope>
  ),
  labels: { confirm: "Delete", cancel: "Cancel" },
  confirmProps: { color: "red" },
  onConfirm: onConfirm,
});

export const deletePageConfirm = (pageNum: number, onConfirm: () => void) => ({
  title: "Delete page",
  children: (
    <HotkeyScope>
      <Text size="sm">
        Delete page {pageNum}? The pages after it move back one.
      </Text>
    </HotkeyScope>
  ),
  labels: { confirm: "Delete", cancel: "Cancel" },
  confirmProps: { color: "red" },
  onConfirm,
});

export const deleteTermConfirm = (name: string, onConfirm: () => void) => ({
  title: "Delete term",
  children: (
    <HotkeyScope>
      <Text size="sm">
        Are you sure you want to delete{" "}
        <Text component="span" fw="bold">
          {`"${name}"`}
        </Text>
      </Text>
    </HotkeyScope>
  ),
  labels: { confirm: "Delete", cancel: "Cancel" },
  confirmProps: { color: "red" },
  onConfirm: onConfirm,
});

export const deleteTagConfirm = (
  text: string,
  termCount: number,
  onConfirm: () => void
) => ({
  title: "Delete term tag",
  children: (
    <HotkeyScope>
      <Text size="sm">
        Delete the tag{" "}
        <Text component="span" fw="bold">
          {`"${text}"`}
        </Text>
        ?{" "}
        {termCount === 1
          ? "It's removed from 1 term."
          : `It's removed from ${termCount} terms.`}
      </Text>
    </HotkeyScope>
  ),
  labels: { confirm: "Delete", cancel: "Cancel" },
  confirmProps: { color: "red" },
  onConfirm,
});

export const deleteTermsConfirm = (count: number, onConfirm: () => void) => ({
  title: "Delete terms",
  children: (
    <HotkeyScope>
      <Text size="sm">
        {count === 1
          ? "Delete the selected term?"
          : `Delete the ${count} selected terms?`}
      </Text>
    </HotkeyScope>
  ),
  labels: { confirm: "Delete", cancel: "Cancel" },
  confirmProps: { color: "red" },
  onConfirm,
});

export const deleteLanguageConfirm = (
  langName: string,
  onConfirm: () => void
) => ({
  title: "Delete language",
  children: (
    <HotkeyScope>
      <>
        <Paper p="lg">
          <Text>
            <strong>WARNING:</strong> deleting a language deletes all its books
            and defined terms!
          </Text>
        </Paper>
        <Text size="sm" mt={10}>
          Are you sure you want to delete{" "}
          <Text component="span" fw="bold">
            {`"${langName}"`}
          </Text>{" "}
          ?
        </Text>
      </>
    </HotkeyScope>
  ),
  labels: { confirm: "Delete", cancel: "Cancel" },
  confirmProps: { color: "red" },
  onConfirm: onConfirm,
});

export const deleteAnkiSpecConfirm = (name: string, onConfirm: () => void) => ({
  title: "Delete Anki export",
  children: (
    <HotkeyScope>
      <Text size="sm">
        Delete the Anki export{" "}
        <Text component="span" fw="bold">
          {`"${name}"`}
        </Text>
        ? Notes already in Anki are kept.
      </Text>
    </HotkeyScope>
  ),
  labels: { confirm: "Delete", cancel: "Cancel" },
  confirmProps: { color: "red" },
  onConfirm,
});
