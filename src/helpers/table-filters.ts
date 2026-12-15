import type { BookListQuery, TermListQuery } from "#api/types";

/** How the api matches a text filter. */
export type MatchMode = NonNullable<
  BookListQuery["titleMode"] & TermListQuery["textMode"]
>;

const MATCH_MODES: readonly string[] = [
  "contains",
  "startsWith",
  "endsWith",
  "equals",
] satisfies MatchMode[];

/** A table column's filter mode as the api's match mode. */
export function matchMode(filterFn: string | undefined): MatchMode {
  return filterFn && MATCH_MODES.includes(filterFn)
    ? (filterFn as MatchMode)
    : "contains";
}

/** A range filter's [min, max]; an empty end is undefined. */
export function range(value: unknown) {
  const [min, max] = Array.isArray(value) ? value : [];
  const toNumber = (v: unknown) =>
    v === undefined || v === null || v === "" ? undefined : Number(v);
  return [toNumber(min), toNumber(max)] as const;
}
