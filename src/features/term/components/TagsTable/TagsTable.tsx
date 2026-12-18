import { useMemo, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Button, Modal } from "@mantine/core";
import { modals } from "@mantine/modals";
import { useTable } from "@tanstack/react-table";
import { IconPlus } from "@tabler/icons-react";
import { TagForm } from "./components/TagForm";
import type { TermTag } from "#api/types";
import { mutation } from "#term/api/mutations";
import { deleteTagConfirm } from "#resources/modals";
import { TableTopToolbar } from "#common/TableTopToolbar/TableTopToolbar";
import { TableTopToolbarDefaultItems } from "#common/TableTopToolbarDefaultItems/TableTopToolbarDefaultItems";
import { DataTable } from "#common/DataTable/DataTable";
import { PaginationBar } from "#common/DataTable/PaginationBar";
import { columnDefinition } from "./columnDefinition";
import { query } from "#term/api/queries";
import { HotkeyScope } from "#common/HotkeyScope/HotkeyScope";
import {
  features,
  type FilterMode,
  type LuteTableMeta,
} from "#resources/table";

const FILTER_MODES: Record<string, FilterMode> = {
  text: "contains",
  comment: "contains",
};

export function TagsTable() {
  const { data } = useSuspenseQuery(query.tags());
  const [openCreateTagModal, setOpenCreateTagModal] = useState(false);
  const [editedTag, setEditedTag] = useState<TermTag | null>(null);
  const [filterModes, setFilterModes] = useState(FILTER_MODES);
  const { mutate: deleteTag } = mutation.useDeleteTag();
  const columns = useMemo(
    () =>
      columnDefinition(filterModes, {
        onEdit: setEditedTag,
        onDelete: (tag) =>
          modals.openConfirmModal(
            deleteTagConfirm(tag.text, tag.termCount, () =>
              deleteTag({ params: { path: { tagId: tag.id } } })
            )
          ),
      }),
    [filterModes, deleteTag]
  );

  const meta = useMemo<LuteTableMeta>(
    () => ({
      filterModes,
      onFilterModeChange: (columnId, mode) =>
        setFilterModes((modes) => ({ ...modes, [columnId]: mode })),
    }),
    [filterModes]
  );

  const table = useTable({
    features,
    columns,
    data,
    getRowId: (row) => String(row.id),
    meta,
  });

  return (
    <>
      <TableTopToolbar>
        <Button
          color="green"
          size="xs"
          onClick={() => setOpenCreateTagModal(true)}
          leftSection={<IconPlus size={22} />}>
          New
        </Button>
        <TableTopToolbarDefaultItems table={table} />
      </TableTopToolbar>
      <DataTable table={table} />
      <PaginationBar table={table} mt="sm" />
      <Modal
        trapFocus
        opened={openCreateTagModal}
        onClose={() => setOpenCreateTagModal(false)}
        title="Create new term tag"
        withCloseButton>
        <HotkeyScope>
          <TagForm onSaved={() => setOpenCreateTagModal(false)} />
        </HotkeyScope>
      </Modal>
      <Modal
        trapFocus
        opened={editedTag !== null}
        onClose={() => setEditedTag(null)}
        title="Edit term tag"
        withCloseButton>
        <HotkeyScope>
          {editedTag && (
            <TagForm tag={editedTag} onSaved={() => setEditedTag(null)} />
          )}
        </HotkeyScope>
      </Modal>
    </>
  );
}
