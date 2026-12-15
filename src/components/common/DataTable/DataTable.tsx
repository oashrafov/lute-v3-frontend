import type { CSSProperties, ReactNode } from "react";
import { Stack, Table, Text, UnstyledButton } from "@mantine/core";
import {
  IconArrowsSort,
  IconSortAscending,
  IconSortDescending,
} from "@tabler/icons-react";
import { flexRender, type RowData } from "@tanstack/react-table";
import type { AppCell, AppHeader, AppTable } from "#resources/table";
import { ColumnFilter } from "./ColumnFilter";
import classes from "./DataTable.module.css";

interface HeaderCell<TData extends RowData> {
  header: AppHeader<TData>;
  table: AppTable<TData>;
}

function HeaderCell<TData extends RowData>({
  header,
  table,
}: HeaderCell<TData>) {
  const { column } = header;
  const meta = column.columnDef.meta;
  const label = header.isPlaceholder
    ? null
    : flexRender(column.columnDef.header, header.getContext());
  const sorted = column.getIsSorted();
  const SortIcon =
    sorted === "asc"
      ? IconSortAscending
      : sorted === "desc"
        ? IconSortDescending
        : IconArrowsSort;

  return (
    <Table.Th
      colSpan={header.colSpan}
      w={meta?.width}
      miw={meta?.minWidth}
      className={classes.th}>
      <Stack gap={4}>
        {column.getCanSort() ? (
          <UnstyledButton
            className={classes.sortButton}
            data-sorted={sorted || undefined}
            onClick={column.getToggleSortingHandler()}>
            {label}
            <SortIcon size={16} className={classes.sortIcon} />
          </UnstyledButton>
        ) : (
          label
        )}
        {meta?.filter && column.getCanFilter() && (
          <ColumnFilter column={column} table={table} />
        )}
      </Stack>
    </Table.Th>
  );
}

interface DataTable<TData extends RowData> {
  table: AppTable<TData>;
  /** Shown in place of the rows when there are none. */
  emptyFallback?: ReactNode;
  getCellStyle?: (cell: AppCell<TData>) => CSSProperties | undefined;
}

/** A table's headers (with sorting and filters) and rows, pinned ones first. */
export function DataTable<TData extends RowData>({
  table,
  emptyFallback,
  getCellStyle,
}: DataTable<TData>) {
  const rows = [...table.getTopRows(), ...table.getCenterRows()];

  return (
    <Table.ScrollContainer minWidth={500} maxHeight={600}>
      <Table stickyHeader withColumnBorders verticalSpacing={4}>
        <Table.Thead>
          {table.getHeaderGroups().map((group) => (
            <Table.Tr key={group.id}>
              {group.headers.map((header) => (
                <HeaderCell key={header.id} header={header} table={table} />
              ))}
            </Table.Tr>
          ))}
        </Table.Thead>
        <Table.Tbody>
          {rows.length === 0 ? (
            <Table.Tr>
              <Table.Td colSpan={table.getVisibleLeafColumns().length}>
                {emptyFallback ?? (
                  <Text size="sm" c="dimmed" ta="center" py="md" fs="italic">
                    No records to display
                  </Text>
                )}
              </Table.Td>
            </Table.Tr>
          ) : (
            rows.map((row) => (
              <Table.Tr
                key={row.id}
                className={classes.row}
                data-pinned={row.getIsPinned() || undefined}>
                {row.getVisibleCells().map((cell) => (
                  <Table.Td key={cell.id} style={getCellStyle?.(cell)}>
                    <table.FlexRender cell={cell} />
                  </Table.Td>
                ))}
              </Table.Tr>
            ))
          )}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
}
