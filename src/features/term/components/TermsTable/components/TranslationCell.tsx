import { Text } from "@mantine/core";
import type { MRT_Row } from "mantine-react-table";
import type { TermListItem } from "#api/types";
import { TermImagePopover } from "../../TermImagePopover/TermImagePopover";

interface TranslationCell {
  row: MRT_Row<TermListItem>;
}

export function TranslationCell({ row }: TranslationCell) {
  const img = row.original.imageUrl;
  return (
    <>
      <Text size="sm" component="span" style={{ whiteSpace: "pre" }}>
        {row.original.translation}
      </Text>
      {img && <TermImagePopover position="right" src={img} />}
    </>
  );
}
