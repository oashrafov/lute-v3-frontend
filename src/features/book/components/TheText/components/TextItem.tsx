import type { ComponentPropsWithRef } from "react";
import type { TextItem as TextItemData } from "#api/types";
import { DEFAULT_HIGHLIGHT_TYPE, TEXTITEM_CLASS } from "#resources/constants";

export function TextItem({
  data,
  id,
  className,
  ...restProps
}: ComponentPropsWithRef<"span"> & { data: TextItemData }) {
  const { word } = data;

  const classes =
    "textitem" +
    (word ? ` ${TEXTITEM_CLASS.word}` : "") +
    (data.isOverlapped ? ` ${TEXTITEM_CLASS.overlapped}` : "") +
    (className ? ` ${className}` : "");

  return (
    <span
      id={String(data.id)}
      className={classes}
      data-lang-id={word?.languageId}
      data-paragraph-id={data.paragraphId}
      data-sentence-id={data.sentenceId}
      data-sentence-start={data.isSentenceStart}
      data-sentence-end={data.isSentenceEnd}
      data-highlight-type={word && DEFAULT_HIGHLIGHT_TYPE[word.status]}
      data-text={data.text}
      data-status={word?.status}
      data-order={data.order}
      data-word-id={word?.id}
      {...restProps}>
      {data.displayText}
    </span>
  );
}
