import type { RowData } from "@tanstack/react-table";
import type { AppColumn } from "#resources/table";

/** A column's header text, for menus and placeholders. */
export function columnLabel<TData extends RowData>(column: AppColumn<TData>) {
  const header = column.columnDef.header;
  return typeof header === "string" ? header : column.id;
}
