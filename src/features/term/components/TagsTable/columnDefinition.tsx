import type { TermTag } from "#api/types";
import {
  columnHelper,
  TEXT_FILTER_MODES,
  type FilterMode,
} from "#resources/table";

const helper = columnHelper<TermTag>();

/** The client filter function of each text filter mode. */
const FILTER_FN = {
  contains: "includesString",
  startsWith: "startsWith",
  endsWith: "endsWith",
} as const;

type TextFilterMode = keyof typeof FILTER_FN;

function filterFn(mode: FilterMode | undefined) {
  return FILTER_FN[(mode ?? "contains") as TextFilterMode];
}

export const columnDefinition = (filterModes: Record<string, FilterMode>) =>
  helper.columns([
    helper.accessor("text", {
      header: "TAG",
      filterFn: filterFn(filterModes.text),
      meta: { filter: "text", filterModes: TEXT_FILTER_MODES },
    }),
    helper.accessor("comment", {
      header: "COMMENT",
      filterFn: filterFn(filterModes.comment),
      meta: { filter: "text", filterModes: TEXT_FILTER_MODES },
    }),
    helper.accessor("termCount", {
      header: "TERM COUNT",
      filterFn: "weakEquals",
      meta: { filter: "text" },
    }),
  ]);
