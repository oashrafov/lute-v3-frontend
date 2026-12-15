import { Text } from "@mantine/core";
import type { TermListItem } from "#api/types";
import { TermImagePopover } from "../../TermImagePopover/TermImagePopover";

interface TranslationCell {
  term: TermListItem;
}

export function TranslationCell({ term }: TranslationCell) {
  const img = term.imageUrl;
  return (
    <>
      <Text size="sm" component="span" style={{ whiteSpace: "pre" }}>
        {term.translation}
      </Text>
      {img && <TermImagePopover position="right" src={img} />}
    </>
  );
}
