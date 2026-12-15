import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_endsWith,
  filterFn_includesString,
  filterFn_startsWith,
  filterFn_weakEquals,
  globalFilteringFeature,
  metaHelper,
  rowPaginationFeature,
  rowPinningFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  type Cell,
  type Column,
  type Header,
  type ReactTable,
  type Row,
  type RowData,
} from "@tanstack/react-table";
import type { RangeSliderProps } from "@mantine/core";

/** How a column's filter input looks. */
export type FilterVariant = "text" | "select" | "range-slider" | "date-range";

/** How a text or number filter matches; the api's names. */
export type FilterMode =
  | "contains"
  | "startsWith"
  | "endsWith"
  | "equals"
  | "notEquals"
  | "greaterThan"
  | "lessThan";

export interface LuteColumnMeta {
  /** The filter input under the header; none if not set. */
  filter?: FilterVariant;
  /** The modes a text filter can switch between. */
  filterModes?: readonly FilterMode[];
  /** The choices of a select filter. */
  filterOptions?: string[];
  filterPlaceholder?: string;
  rangeSliderProps?: Partial<RangeSliderProps>;
  /** Width of the column, in px. */
  width?: number;
  minWidth?: number;
}

export interface LuteTableMeta {
  /** The current mode of each column filter that has modes. */
  filterModes?: Record<string, FilterMode>;
  onFilterModeChange?: (columnId: string, mode: FilterMode) => void;
}

/**
 * The features of every table in the app. Server-driven tables turn the
 * client row models off with the `manual*` options.
 */
export const features = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowSortingFeature,
  rowPaginationFeature,
  columnVisibilityFeature,
  rowPinningFeature,
  rowSelectionFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: {
    includesString: filterFn_includesString,
    startsWith: filterFn_startsWith,
    endsWith: filterFn_endsWith,
    weakEquals: filterFn_weakEquals,
  },
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    basic: sortFn_basic,
    datetime: sortFn_datetime,
    text: sortFn_text,
  },
  columnMeta: metaHelper<LuteColumnMeta>(),
  tableMeta: metaHelper<LuteTableMeta>(),
});

export type Features = typeof features;
export type AppTable<TData extends RowData> = ReactTable<Features, TData>;
export type AppRow<TData extends RowData> = Row<Features, TData>;
export type AppCell<TData extends RowData> = Cell<Features, TData, unknown>;
export type AppColumn<TData extends RowData> = Column<Features, TData, unknown>;
export type AppHeader<TData extends RowData> = Header<Features, TData, unknown>;

export function columnHelper<TData extends RowData>() {
  return createColumnHelper<Features, TData>();
}

export const FILTER_MODE_LABEL: Record<FilterMode, string> = {
  contains: "Contains",
  startsWith: "Starts with",
  endsWith: "Ends with",
  equals: "Equals",
  notEquals: "Not equals",
  greaterThan: "Greater than",
  lessThan: "Less than",
};

export const TEXT_FILTER_MODES = [
  "contains",
  "startsWith",
  "endsWith",
] as const;
export const NUMBER_FILTER_MODES = [
  "equals",
  "greaterThan",
  "lessThan",
  "notEquals",
] as const;
