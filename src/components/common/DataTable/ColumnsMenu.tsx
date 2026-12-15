import { ActionIcon, Checkbox, Popover, Stack, Tooltip } from "@mantine/core";
import { IconColumns } from "@tabler/icons-react";
import type { RowData } from "@tanstack/react-table";
import type { AppTable } from "#resources/table";
import { columnLabel } from "./columnLabel";

interface ColumnsMenu<TData extends RowData> {
  table: AppTable<TData>;
}

/** Shows and hides a table's columns. */
export function ColumnsMenu<TData extends RowData>({
  table,
}: ColumnsMenu<TData>) {
  const columns = table.getAllLeafColumns().filter((c) => c.getCanHide());

  return (
    <Popover shadow="md" position="bottom-end">
      <Popover.Target>
        <Tooltip label="Show/hide columns">
          <ActionIcon
            variant="default"
            size="input-xs"
            aria-label="Show/hide columns">
            <IconColumns size={16} />
          </ActionIcon>
        </Tooltip>
      </Popover.Target>
      <Popover.Dropdown>
        <Stack gap="xs">
          {columns.map((column) => (
            <Checkbox
              key={column.id}
              size="xs"
              label={columnLabel(column)}
              checked={column.getIsVisible()}
              onChange={column.getToggleVisibilityHandler()}
            />
          ))}
        </Stack>
      </Popover.Dropdown>
    </Popover>
  );
}
