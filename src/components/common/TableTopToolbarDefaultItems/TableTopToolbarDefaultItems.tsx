import { Group } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";
import type { RowData } from "@tanstack/react-table";
import type { AppTable } from "#resources/table";
import { DebouncedTextInput } from "#common/DataTable/DebouncedTextInput";
import { ColumnsMenu } from "#common/DataTable/ColumnsMenu";

interface TableTopToolbarDefaultItems<TData extends RowData> {
  table: AppTable<TData>;
}

/** The table's search and its show/hide columns menu. */
export function TableTopToolbarDefaultItems<TData extends RowData>({
  table,
}: TableTopToolbarDefaultItems<TData>) {
  return (
    <Group wrap="nowrap" gap={5}>
      <DebouncedTextInput
        w={200}
        size="xs"
        placeholder="Search"
        leftSection={<IconSearch size={16} />}
        value={table.state.globalFilter ?? ""}
        onChange={(v) => table.setGlobalFilter(v || undefined)}
      />
      <ColumnsMenu table={table} />
    </Group>
  );
}
