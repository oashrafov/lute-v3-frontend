import { ActionIcon, Menu } from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import {
  IconArchive,
  IconArchiveOff,
  IconDots,
  IconEdit,
  IconTrash,
} from "@tabler/icons-react";
import { deleteBookConfirm } from "#resources/modals";
import type { BookListItem } from "#api/types";
import { mutation } from "#book/api/mutations";
import { bookDeleted } from "#book/resources/notifications";
import { ExportUnknownTermsItem } from "#book/components/common/ExportUnknownTermsItem";

interface ActionsCell {
  book: BookListItem;
  onEdit: (book: BookListItem) => void;
}

export function ActionsCell({ book, onEdit }: ActionsCell) {
  const { id: bookId, title, archived } = book;
  const { mutate: updateBook } = mutation.useUpdateBook();
  const { mutate: deleteBook } = mutation.useDeleteBook();

  function setArchived(archived: boolean) {
    updateBook({ params: { path: { bookId } }, body: { archived } });
  }

  function handleOpenDeleteModal() {
    modals.openConfirmModal(
      deleteBookConfirm(title, () =>
        deleteBook(
          { params: { path: { bookId } } },
          { onSuccess: () => notifications.show(bookDeleted(title)) }
        )
      )
    );
  }

  return (
    <Menu shadow="sm">
      <Menu.Target>
        <ActionIcon size="sm" variant="subtle" display="block">
          <IconDots color="var(--mantine-color-dimmed)" />
        </ActionIcon>
      </Menu.Target>

      <Menu.Dropdown>
        <Menu.Item
          color="blue"
          leftSection={<IconEdit size={20} />}
          onClick={() => onEdit(book)}>
          Edit
        </Menu.Item>
        {archived ? (
          <Menu.Item
            color="orange"
            leftSection={<IconArchiveOff size={20} />}
            onClick={() => setArchived(false)}>
            Unarchive
          </Menu.Item>
        ) : (
          <Menu.Item
            color="orange"
            leftSection={<IconArchive size={20} />}
            onClick={() => setArchived(true)}>
            Archive
          </Menu.Item>
        )}
        <ExportUnknownTermsItem bookId={bookId} iconSize={20} />
        <Menu.Item
          color="red"
          leftSection={<IconTrash size={20} />}
          onClick={handleOpenDeleteModal}>
          Delete
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
