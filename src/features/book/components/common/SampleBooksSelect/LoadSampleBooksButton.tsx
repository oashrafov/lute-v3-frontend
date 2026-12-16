import { ActionIcon } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { IconCheck } from "@tabler/icons-react";
import { sampleBooksAdded } from "#book/resources/notifications";
import { mutation } from "#language/api/mutations";

interface LoadSampleBooksButton {
  langName: string;
  onSuccess?: (langName: string) => void;
  onConfirm?: () => void;
}

export function LoadSampleBooksButton({
  langName,
  onSuccess,
  onConfirm,
}: LoadSampleBooksButton) {
  const { mutateAsync, isPending } = mutation.useCreatePresetLanguage();

  async function loadSampleBooks() {
    try {
      await mutateAsync({
        params: { path: { name: langName } },
        body: { loadStories: true },
      });
    } catch {
      // The mutation cache has shown the error.
      return;
    }
    // Here rather than in mutate's onSuccess, which is skipped if this button
    // has unmounted meanwhile, e.g. with the welcome alert once a language exists.
    notifications.show(
      sampleBooksAdded(`Sample book(s) for "${langName}" added`)
    );
    onSuccess?.(langName);
    onConfirm?.();
  }

  return (
    <ActionIcon
      size="md"
      variant="light"
      loading={isPending}
      onClick={() => void loadSampleBooks()}>
      <IconCheck />
    </ActionIcon>
  );
}
