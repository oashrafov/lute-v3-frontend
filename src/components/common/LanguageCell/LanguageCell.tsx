import { UnstyledButton } from "@mantine/core";
import type { RowData } from "@tanstack/react-table";
import type { AppColumn } from "#resources/table";

interface LanguageCell {
  language: string;
  /** The language column, which a click filters to this language. */
  column: Pick<AppColumn<RowData>, "setFilterValue">;
}

export function LanguageCell({ language, column }: LanguageCell) {
  function handleSetFilter() {
    column.setFilterValue((current: unknown) =>
      current === language ? undefined : language
    );
  }

  return (
    <UnstyledButton fz="sm" onClick={handleSetFilter}>
      {language}
    </UnstyledButton>
  );
}
