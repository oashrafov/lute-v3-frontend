import { useSuspenseQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { Button, Text, Tooltip } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import {
  MantineReactTable,
  useMantineReactTable,
  type MRT_ColumnDef,
} from "mantine-react-table";
import { TableTopToolbar } from "#common/TableTopToolbar/TableTopToolbar";
import { getDefaultTableOptions } from "#resources/table-options-default";
import { apiUrl } from "#api/client";
import type { Backup } from "#api/types";
import { query } from "#settings/api/queries";
import { mutation } from "#settings/api/mutations";

const defaultOptions = getDefaultTableOptions<Backup>();

const columns: MRT_ColumnDef<Backup>[] = [
  {
    accessorKey: "name",
    header: "FILE NAME",
    Cell: ({ row }) => (
      <Tooltip label="Download">
        <Button
          c="inherit"
          fw="normal"
          size="compact-sm"
          variant="subtle"
          component="a"
          href={apiUrl("/backups/{name}/download", {
            path: { name: row.original.name },
          })}>
          {row.original.name}
        </Button>
      </Tooltip>
    ),
  },
  {
    accessorKey: "size",
    header: "FILE SIZE",
  },
  {
    accessorKey: "lastModified",
    header: "LAST MODIFIED",
    Cell: ({ row }) =>
      dayjs(row.original.lastModified).format("YYYY-MM-DD HH:mm:ss"),
  },
];

export function BackupsTable() {
  const { data } = useSuspenseQuery(query.backups());
  const { mutate: createBackup, isPending } = mutation.useCreateBackup();

  const table = useMantineReactTable({
    ...defaultOptions,
    columns,
    data: data.backups,

    enableColumnFilters: false,
    enablePagination: false,
    enableSorting: false,

    renderTopToolbar: () => (
      <TableTopToolbar>
        <Button
          color="green"
          size="xs"
          onClick={() => createBackup({})}
          loading={isPending}
          leftSection={<IconPlus size={22} />}>
          New
        </Button>
        <Text
          component="p"
          size="sm"
          p={5}>{`Backups directory: ${data.directory}`}</Text>
      </TableTopToolbar>
    ),
  });

  return <MantineReactTable table={table} />;
}
