import dayjs from "dayjs";
import type {
  MRT_ColumnFilterFnsState,
  MRT_ColumnFiltersState,
  MRT_PaginationState,
  MRT_SortingState,
} from "mantine-react-table";
import type { LanguageChoice, TermListQuery, TermStatus } from "#api/types";
import { matchMode, range } from "#helpers/table-filters";

type SortField = NonNullable<
  TermListQuery["sort"]
>[number] extends `${infer F}:${string}`
  ? F
  : never;

const SORT_FIELDS: readonly string[] = [
  "text",
  "parents",
  "translation",
  "languageName",
  "status",
  "createdAt",
  "tags",
] satisfies SortField[];

/** The statuses at the status filter slider's marks, 0 to 7. */
export const STATUS_SLIDER: TermStatus[] = [0, 1, 2, 3, 4, 5, 99, 98];

/** A date filter's day, as the api's local date. */
function day(value: unknown) {
  return value instanceof Date ? dayjs(value).format("YYYY-MM-DD") : undefined;
}

interface TableState {
  pagination: MRT_PaginationState;
  sorting: MRT_SortingState;
  globalFilter: string;
  columnFilters: MRT_ColumnFiltersState;
  columnFilterFns: MRT_ColumnFilterFnsState;
  parentsOnly: boolean;
  /** Only these terms (and their parents). */
  ids?: number[];
}

export function toTermListQuery(
  state: TableState,
  languages: LanguageChoice[]
): TermListQuery {
  const query: TermListQuery = {
    page: state.pagination.pageIndex + 1,
    pageSize: state.pagination.pageSize,
    q: state.globalFilter || undefined,
    parentsOnly: state.parentsOnly,
    ids: state.ids?.length ? state.ids : undefined,
    sort: state.sorting.flatMap(({ id, desc }) =>
      SORT_FIELDS.includes(id)
        ? [`${id as SortField}:${desc ? "desc" : "asc"}` as const]
        : []
    ),
  };

  for (const { id, value } of state.columnFilters) {
    switch (id) {
      case "text":
        query.text = String(value);
        query.textMode = matchMode(state.columnFilterFns.text);
        break;
      case "parents":
        query.parents = String(value);
        query.parentsMode = matchMode(state.columnFilterFns.parents);
        break;
      case "translation":
        query.translation = String(value);
        query.translationMode = matchMode(state.columnFilterFns.translation);
        break;
      case "tags":
        query.tags = String(value);
        query.tagsMode = "equals";
        break;
      case "languageName":
        query.languageId = languages.find((lang) => lang.name === value)?.id;
        break;
      case "status": {
        const [min = 0, max = STATUS_SLIDER.length - 1] = range(value);
        query.status = STATUS_SLIDER.slice(min, max + 1);
        break;
      }
      case "createdAt": {
        const [from, to] = Array.isArray(value) ? value : [];
        query.createdFrom = day(from);
        query.createdTo = day(to);
        break;
      }
    }
  }

  return query;
}
