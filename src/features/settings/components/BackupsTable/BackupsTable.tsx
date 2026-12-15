import { useSuspenseQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { Button, Text, Tooltip } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useTable } from "@tanstack/react-table";
import { TableTopToolbar } from "#common/TableTopToolbar/TableTopToolbar";
import { DataTable } from "#common/DataTable/DataTable";
import { columnHelper, features } from "#resources/table";
import { apiUrl } from "#api/client";
import type { Backup } from "#api/types";
import { query } from "#settings/api/queries";
import { mutation } from "#settings/api/mutations";

const helper = columnHelper<Backup>();

const columns = helper.columns([
  helper.accessor("name", {
    header: "FILE NAME",
    cell: ({ row }) => (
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
  }),
  helper.accessor("size", { header: "FILE SIZE" }),
  helper.accessor("lastModified", {
    header: "LAST MODIFIED",
    cell: ({ row }) =>
      dayjs(row.original.lastModified).format("YYYY-MM-DD HH:mm:ss"),
  }),
]);

export function BackupsTable() {
  const { data } = useSuspenseQuery(query.backups());
  const { mutate: createBackup, isPending } = mutation.useCreateBackup();

  const table = useTable({
    features,
    columns,
    data: data.backups,
    enableSorting: false,
    enableColumnFilters: false,
    // Shows every backup on one page.
    manualPagination: true,
  });

  return (
    <>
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
      <DataTable table={table} />
    </>
  );
}
