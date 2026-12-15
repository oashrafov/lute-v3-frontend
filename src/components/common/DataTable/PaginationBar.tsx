import {
  Group,
  Pagination,
  Select,
  Text,
  type GroupProps,
} from "@mantine/core";
import type { RowData } from "@tanstack/react-table";
import type { AppTable } from "#resources/table";

const PAGE_SIZES = ["10", "25", "50", "100"];

interface PaginationBar<TData extends RowData> extends GroupProps {
  table: AppTable<TData>;
}

export function PaginationBar<TData extends RowData>({
  table,
  ...props
}: PaginationBar<TData>) {
  const { pageIndex, pageSize } = table.state.pagination;
  const rowCount = table.getRowCount();
  const first = rowCount === 0 ? 0 : pageIndex * pageSize + 1;
  const last = Math.min(rowCount, (pageIndex + 1) * pageSize);

  return (
    <Group gap="sm" justify="flex-end" wrap="nowrap" {...props}>
      <Select
        size="xs"
        w={80}
        aria-label="Rows per page"
        data={PAGE_SIZES}
        value={String(pageSize)}
        onChange={(v) => v && table.setPageSize(Number(v))}
        allowDeselect={false}
      />
      <Text size="sm" style={{ whiteSpace: "nowrap" }}>
        {first}-{last} of {rowCount}
      </Text>
      <Pagination
        size="sm"
        withEdges
        total={table.getPageCount()}
        value={pageIndex + 1}
        onChange={(page) => table.setPageIndex(page - 1)}
      />
    </Group>
  );
}
