import type {
  ColumnFiltersState,
  PaginationState,
  SortingState,
} from "@tanstack/react-table";
import type { BookListQuery, LanguageChoice } from "#api/types";
import type { Shelf } from "#book/resources/types";
import type { FilterMode } from "#resources/table";
import { matchMode } from "#helpers/table-filters";

/** Table column ids to the api's sort fields. */
const SORT_FIELDS = {
  title: "title",
  languageName: "languageName",
  wordCount: "wordCount",
  status: "unknownPercent",
  tags: "tags",
  lastRead: "lastRead",
} as const;

/**
 * A number filter (word count, unknown %) as the api's inclusive [min, max].
 * Both columns hold whole numbers. The api can't exclude a value, so
 * "notEquals" isn't applied.
 */
function numberRange(value: unknown, filterFn: string | undefined) {
  const n = value === "" || value === null ? NaN : Number(value);
  if (Number.isNaN(n)) return [undefined, undefined] as const;
  switch (filterFn) {
    case "equals":
      return [Math.ceil(n), Math.floor(n)] as const;
    case "greaterThan":
      return [Math.floor(n) + 1, undefined] as const;
    case "lessThan":
      return [undefined, Math.ceil(n) - 1] as const;
    default:
      return [undefined, undefined] as const;
  }
}

interface TableState {
  shelf: Shelf;
  pagination: PaginationState;
  sorting: SortingState;
  globalFilter: string;
  columnFilters: ColumnFiltersState;
  columnFilterFns: Record<string, FilterMode>;
}

export function toBookListQuery(
  state: TableState,
  languages: LanguageChoice[]
): BookListQuery {
  const query: BookListQuery = {
    shelf: state.shelf,
    page: state.pagination.pageIndex + 1,
    pageSize: state.pagination.pageSize,
    q: state.globalFilter || undefined,
    sort: state.sorting.flatMap(({ id, desc }) =>
      id in SORT_FIELDS
        ? [
            `${SORT_FIELDS[id as keyof typeof SORT_FIELDS]}:${desc ? "desc" : "asc"}` as const,
          ]
        : []
    ),
  };

  for (const { id, value } of state.columnFilters) {
    switch (id) {
      case "title":
        query.title = String(value);
        query.titleMode = matchMode(state.columnFilterFns.title);
        break;
      case "languageName":
        query.languageId = languages.find((lang) => lang.name === value)?.id;
        break;
      case "tags":
        query.tags = String(value);
        query.tagsMode = "equals";
        break;
      case "wordCount":
        [query.wordCountMin, query.wordCountMax] = numberRange(
          value,
          state.columnFilterFns.wordCount
        );
        break;
      case "status":
        [query.unknownPercentMin, query.unknownPercentMax] = numberRange(
          value,
          state.columnFilterFns.status
        );
        break;
    }
  }

  return query;
}
