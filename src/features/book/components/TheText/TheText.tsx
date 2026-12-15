import { Fragment, memo, type MouseEvent } from "react";
import { TextItem } from "./components/TextItem";
import { WordTextItem } from "./components/WordTextItem";
import type {
  Paragraph,
  TextItem as TextItemData,
  WordTextItem as WordTextItemData,
} from "#api/types";
import type { WordElement } from "#resources/types";

interface TheText {
  paragraphs: Paragraph[];
  onSelectEnd: (e: MouseEvent<WordElement>) => Promise<void>;
}

function isWord(item: TextItemData): item is WordTextItemData {
  return item.word !== null;
}

export const TheText = memo(function TheText({
  paragraphs,
  onSelectEnd,
}: TheText) {
  return (
    <div className="thetext">
      {paragraphs.map((paragraph, index) => (
        <p key={index} className="textparagraph">
          {paragraph.map((sentence, index) => (
            <span key={index}>
              {sentence.map((textitem) => (
                <Fragment key={textitem.id}>
                  {isWord(textitem) ? (
                    <WordTextItem data={textitem} onMouseUp={onSelectEnd} />
                  ) : (
                    <TextItem data={textitem} />
                  )}
                </Fragment>
              ))}
            </span>
          ))}
        </p>
      ))}
    </div>
  );
});
