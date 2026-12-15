import { useMemo, useState } from "react";
import { useSearch } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { Modal } from "@mantine/core";
import {
  functionalUpdate,
  useTable,
  type ColumnFiltersState,
  type ColumnVisibilityState,
  type PaginationState,
  type SortingState,
} from "@tanstack/react-table";
import BulkTermForm from "../BulkTermForm/BulkTermForm";
import { TopToolbar } from "./components/TopToolbar";
import { EmptyRow } from "#common/EmptyRow/EmptyRow";
import { DataTable } from "#common/DataTable/DataTable";
import { PaginationBar } from "#common/DataTable/PaginationBar";
import { columnDefinition } from "./columnDefinition";
import { DEFAULT_STATUS_FILTER, toTermListQuery } from "./termListQuery";
import { query as termQuery } from "#term/api/queries";
import type { TermListItem } from "#api/types";
import { query as settingsQuery } from "#settings/api/queries";
import { HotkeyScope } from "#common/HotkeyScope/HotkeyScope";
import {
  features,
  type AppCell,
  type FilterMode,
  type LuteTableMeta,
} from "#resources/table";

const PAGINATION = {
  pageIndex: 0,
  pageSize: 25,
};

const FILTER_MODES: Record<string, FilterMode> = {
  text: "contains",
  parents: "contains",
  translation: "contains",
};

const COLUMN_FILTERS = [{ id: "status", value: DEFAULT_STATUS_FILTER }];

const NO_TERMS: TermListItem[] = [];

function getCellStyle(cell: AppCell<TermListItem>) {
  const isRtl = cell.row.original.textDirection === "rtl";
  return cell.column.id === "text" && isRtl
    ? { textAlign: "right" as const }
    : undefined;
}

export function TermsTable() {
  const { termIds } = useSearch({ strict: false });
  const { data: appState } = useSuspenseQuery(settingsQuery.appState());
  const { data: termTags } = useSuspenseQuery(termQuery.tagSuggestions());
  const [editModalOpened, setEditModalOpened] = useState(false);

  const [showParentsOnly, setShowParentsOnly] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState<PaginationState>(PAGINATION);
  const [globalFilter, setGlobalFilter] = useState("");
  const [columnFilters, setColumnFilters] =
    useState<ColumnFiltersState>(COLUMN_FILTERS);
  const [filterModes, setFilterModes] = useState(FILTER_MODES);
  const [columnVisibility, setColumnVisibility] =
    useState<ColumnVisibilityState>({ createdAt: false, parents: true });

  // A new query starts at its first page.
  function toFirstPage() {
    setPagination((p) => ({ ...p, pageIndex: 0 }));
  }

  const columns = useMemo(
    () => columnDefinition(appState.languageChoices, termTags),
    [appState, termTags]
  );

  const listQuery = toTermListQuery(
    {
      pagination,
      sorting,
      globalFilter,
      columnFilters,
      columnFilterFns: filterModes,
      parentsOnly: showParentsOnly,
      ids: termIds,
    },
    appState.languageChoices
  );
  const { data } = useQuery(termQuery.list(listQuery));

  function handleShowParentsOnly() {
    setColumnVisibility((v) => ({
      ...v,
      parents: !v.parents,
    }));
    setShowParentsOnly((v) => !v);
    toFirstPage();
  }

  const meta = useMemo<LuteTableMeta>(
    () => ({
      filterModes,
      onFilterModeChange: (columnId, mode) => {
        setFilterModes((modes) => ({ ...modes, [columnId]: mode }));
        toFirstPage();
      },
    }),
    [filterModes]
  );

  const table = useTable({
    features,
    columns,
    data: data?.data ?? NO_TERMS,
    rowCount: data?.filteredCount,
    state: {
      columnFilters,
      globalFilter,
      pagination,
      sorting,
      columnVisibility,
    },
    onColumnFiltersChange: (updater) => {
      setColumnFilters(updater);
      toFirstPage();
    },
    onGlobalFilterChange: (updater) => {
      setGlobalFilter((prev) => functionalUpdate(updater, prev) ?? "");
      toFirstPage();
    },
    onSortingChange: (updater) => {
      setSorting(updater);
      toFirstPage();
    },
    onPaginationChange: setPagination,
    onColumnVisibilityChange: setColumnVisibility,
    manualFiltering: true,
    manualPagination: true,
    manualSorting: true,
    getRowId: (row) => String(row.id),
    meta,
  });

  const language = columnFilters.find((f) => f.id === "languageName")?.value as
    | string
    | undefined;

  return (
    <>
      <TopToolbar
        table={table}
        showParentsOnly={showParentsOnly}
        onShowParentsOnly={handleShowParentsOnly}
        onSetEditModalOpened={setEditModalOpened}
        showNewTermButton={!termIds || termIds.length === 0}
      />
      <DataTable
        table={table}
        getCellStyle={getCellStyle}
        emptyFallback={
          language && <EmptyRow tableName="terms" language={language} />
        }
      />
      <PaginationBar table={table} mt="sm" />
      <Modal
        trapFocus
        opened={editModalOpened}
        onClose={() => setEditModalOpened(false)}
        styles={{ title: { fontWeight: 700 } }}
        title="Edit term(s)"
        withCloseButton>
        <HotkeyScope>
          <BulkTermForm
            terms={table
              .getSelectedRowModel()
              .rows.map((row) => row.original.id)}
          />
        </HotkeyScope>
      </Modal>
    </>
  );
}
