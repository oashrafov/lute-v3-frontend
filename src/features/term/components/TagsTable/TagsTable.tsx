import { useMemo, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Button, Modal } from "@mantine/core";
import { useTable } from "@tanstack/react-table";
import { IconPlus } from "@tabler/icons-react";
import { NewTagForm } from "./components/NewTagForm";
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
  const [filterModes, setFilterModes] = useState(FILTER_MODES);
  const columns = useMemo(() => columnDefinition(filterModes), [filterModes]);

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
          <NewTagForm />
        </HotkeyScope>
      </Modal>
    </>
  );
}
