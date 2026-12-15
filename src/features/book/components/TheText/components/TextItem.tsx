import { forwardRef, type ComponentPropsWithoutRef } from "react";
import type { TextItem as TextItemData } from "#api/types";
import { DEFAULT_HIGHLIGHT_TYPE, TEXTITEM_CLASS } from "#resources/constants";

export const TextItem = forwardRef<
  HTMLSpanElement,
  ComponentPropsWithoutRef<"span"> & { data: TextItemData }
>(function TextItem(props, ref) {
  const { data, id, className, ...restProps } = props;
  const { word } = data;

  const classes =
    "textitem" +
    (word ? ` ${TEXTITEM_CLASS.word}` : "") +
    (data.isOverlapped ? ` ${TEXTITEM_CLASS.overlapped}` : "") +
    (className ? ` ${className}` : "");

  return (
    <span
      ref={ref}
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
});
