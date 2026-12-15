import type { Dispatch, SetStateAction } from "react";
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
import type { MRT_Row } from "mantine-react-table";
import { deleteBookConfirm } from "#resources/modals";
import type { BookListItem } from "#api/types";
import { mutation } from "#book/api/mutations";
import { bookDeleted } from "#book/resources/notifications";

interface ActionsCell {
  row: MRT_Row<BookListItem>;
  onEditedRow: Dispatch<SetStateAction<MRT_Row<BookListItem> | null>>;
}

export function ActionsCell({ row, onEditedRow }: ActionsCell) {
  const { id: bookId, title, archived } = row.original;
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
          onClick={() => onEditedRow(row)}>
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
