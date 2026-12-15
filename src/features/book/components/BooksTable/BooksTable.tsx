import { memo, useEffect, useMemo, useState } from "react";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { Group, SegmentedControl } from "@mantine/core";
import {
  functionalUpdate,
  useTable,
  type ColumnFiltersState,
  type PaginationState,
  type RowPinningState,
  type SortingState,
  type Updater,
} from "@tanstack/react-table";
import { EditBookModal } from "./components/EditBookModal";
import { EmptyRow } from "#common/EmptyRow/EmptyRow";
import { TableTopToolbar } from "#common/TableTopToolbar/TableTopToolbar";
import { TableTopToolbarDefaultItems } from "#common/TableTopToolbarDefaultItems/TableTopToolbarDefaultItems";
import { DataTable } from "#common/DataTable/DataTable";
import { PaginationBar } from "#common/DataTable/PaginationBar";
import { BookActions } from "./components/BookActions";
import { useColumnDefinition } from "./columnDefinition";
import { setLocalStorageItem, getFromLocalStorage } from "#helpers/general";
import { TABLE_PAGE_SIZE } from "#resources/constants";
import {
  features,
  type FilterMode,
  type LuteTableMeta,
} from "#resources/table";
import { query } from "#book/api/queries";
import { query as settingsQuery } from "#settings/api/queries";
import type { BookListItem } from "#api/types";
import type { Shelf } from "#book/resources/types";
import { toBookListQuery } from "./bookListQuery";

const PAGINATION = {
  pageIndex: 0,
  pageSize: TABLE_PAGE_SIZE,
};

const FILTER_MODES: Record<string, FilterMode> = {
  title: "contains",
  wordCount: "greaterThan",
  status: "greaterThan",
};

const INITIAL_STATE = { columnVisibility: { tags: false } };

const NO_BOOKS: BookListItem[] = [];

export const BooksTable = memo(function BooksTable() {
  const [editedBook, setEditedBook] = useState<BookListItem | null>(null);
  const [rowPinning, setRowPinning] = useState<RowPinningState>(
    () =>
      getFromLocalStorage("Lute.booksTable.pinnedRows", {
        top: [],
        bottom: [],
      }) as RowPinningState
  );

  function handleRowPinning(updater: Updater<RowPinningState>) {
    setRowPinning((prev) => {
      const res = functionalUpdate(updater, prev);
      setLocalStorageItem("Lute.booksTable.pinnedRows", res);
      return res;
    });
  }

  const [shelf, setShelf] = useState<Shelf>("active");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState<PaginationState>(PAGINATION);
  const [globalFilter, setGlobalFilter] = useState("");
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [filterModes, setFilterModes] = useState(FILTER_MODES);

  // A new query starts at its first page.
  function toFirstPage() {
    setPagination((p) => ({ ...p, pageIndex: 0 }));
  }

  const columns = useColumnDefinition(setEditedBook);

  const { data: appState } = useSuspenseQuery(settingsQuery.appState());
  const { data: books } = useQuery(
    query.list(
      toBookListQuery(
        {
          shelf,
          pagination,
          sorting,
          globalFilter,
          columnFilters,
          columnFilterFns: filterModes,
        },
        appState.languageChoices
      )
    )
  );

  // Pinned books stay at the top whatever the page, shelf and filters are.
  const pinnedIds = rowPinning.top.map(Number);
  const { data: pinned } = useQuery({
    ...query.list({ shelf: "all", ids: pinnedIds }),
    enabled: pinnedIds.length > 0,
  });
  const pageBooks = books?.data ?? NO_BOOKS;
  const { rows, shownPinning } = useMemo(() => {
    const pinnedIds = rowPinning.top.map(Number);
    // Until the pinned query has a book, the copy on this page stands in for it.
    const pinnedBooks = pinnedIds.flatMap((id) => {
      const book =
        pinned?.data.find((b) => b.id === id) ??
        pageBooks.find((b) => b.id === id);
      return book ? [book] : [];
    });
    return {
      rows: [
        ...pinnedBooks,
        ...pageBooks.filter((book) => !pinnedIds.includes(book.id)),
      ],
      // The table throws on a pinned row it doesn't have, e.g. a deleted book.
      shownPinning: {
        ...rowPinning,
        top: pinnedBooks.map((book) => String(book.id)),
      },
    };
  }, [rowPinning, pinned, pageBooks]);

  // The archived shelves are disabled once nothing is archived.
  useEffect(() => {
    if (books?.archivedCount === 0) setShelf("active");
  }, [books?.archivedCount]);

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
    data: rows,
    rowCount: books?.filteredCount,
    initialState: INITIAL_STATE,
    state: {
      columnFilters,
      globalFilter,
      pagination,
      sorting,
      rowPinning: shownPinning,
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
    onRowPinningChange: handleRowPinning,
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
      <TableTopToolbar>
        <BookActions table={table} />
        <TableTopToolbarDefaultItems table={table} />
      </TableTopToolbar>
      <DataTable
        table={table}
        emptyFallback={
          language && <EmptyRow tableName="books" language={language} />
        }
      />
      <Group justify="space-between" mt="sm" wrap="nowrap">
        <SegmentedControl
          size="sm"
          value={shelf}
          onChange={(val) => {
            setShelf(val as Shelf);
            toFirstPage();
          }}
          data={[
            { label: "Active", value: "active" },
            {
              label: "All",
              value: "all",
              disabled: books?.archivedCount === 0,
            },
            {
              label: "Archived",
              value: "archived",
              disabled: books?.archivedCount === 0,
            },
          ]}
        />
        <PaginationBar table={table} />
      </Group>
      <EditBookModal
        opened={!!editedBook}
        book={editedBook}
        onClose={() => setEditedBook(null)}
      />
    </>
  );
});
