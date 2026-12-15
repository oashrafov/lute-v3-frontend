import type { ComponentProps } from "react";
import {
  handleMouseDown,
  handleMouseOver,
  handleMouseOut,
} from "#helpers/interactions-desktop";
import { TermPopup } from "#term/components/TermPopup/TermPopup";
import { TextItem } from "./TextItem";
import type { WordTextItem as WordTextItemData } from "#api/types";

interface WordTextItemProps extends ComponentProps<typeof TextItem> {
  data: WordTextItemData;
}

export function WordTextItem({ data, ...props }: WordTextItemProps) {
  const textitem = (
    <TextItem
      {...props}
      data={data}
      onMouseDown={handleMouseDown}
      onMouseOver={handleMouseOver}
      onMouseOut={handleMouseOut}
    />
  );
  return data.word.id ? (
    <TermPopup id={data.word.id}>{textitem}</TermPopup>
  ) : (
    textitem
  );
}
