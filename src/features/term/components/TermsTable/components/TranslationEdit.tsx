import { useState } from "react";
import { Image, Textarea } from "@mantine/core";
import type { MRT_Cell, MRT_Row } from "mantine-react-table";
import type { TermListItem } from "#api/types";

interface TranslationEdit {
  row: MRT_Row<TermListItem>;
  cell: MRT_Cell<TermListItem, unknown>;
}

export function TranslationEdit({ row, cell }: TranslationEdit) {
  const cellValue = cell.getValue();
  const [value, setValue] = useState(
    typeof cellValue === "string" ? cellValue : ""
  );
  const img = row.original.imageUrl;
  return (
    <>
      <Textarea
        wrapperProps={{ dir: row.original.textDirection }}
        rows={1}
        size="xs"
        autosize
        spellCheck={false}
        autoCapitalize="off"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          cell.row._valuesCache[cell.column.id] = e.target.value;
        }}
      />
      {img && <Image mt={5} src={img} radius={5} h={50} w={50} />}
    </>
  );
}
