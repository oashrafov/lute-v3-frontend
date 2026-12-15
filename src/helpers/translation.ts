import type { Dictionary } from "#api/types";
import type { TextitemElement, TextUnit } from "#resources/types";
import { getLookupURL, openDictPopup } from "./language";
import { getMatchedTextitems, getTextContent } from "./text";

export function translateTextContent(
  textitem: TextitemElement,
  unit?: Exclude<TextUnit, "page">
) {
  const textitems = getMatchedTextitems(textitem, unit);
  const text = getTextContent(textitems);
  // TODO: pass the language's sentence dictionaries and the "open in new tab"
  // setting, and show embedded dictionaries in the reader.
  showTextTranslation(text, [], false);

  return { text, textitems };
}

/**
 * Look the text up in the language's sentence dictionaries. Translating the
 * same text again moves on to the next dictionary.
 */
function showTextTranslation(
  text: string,
  dicts: Dictionary[],
  inNewTab: boolean
) {
  if (text == "") return;

  const sentenceDicts = dicts.filter(
    (dict) => dict.usedFor === "sentences" && dict.isActive
  );
  if (sentenceDicts.length == 0) {
    console.log("No sentence translation dictionaries configured.");
    return;
  }

  const dict = sentenceDicts[_getTranslationDictIndex(text, sentenceDicts)];
  const url = getLookupURL(dict.url, text);
  if (dict.type === "popup") {
    openDictPopup(url, inNewTab);
  } else {
    // TODO: show embedded dictionaries in the reader.
  }
}

let lastTranslatedText = "";
let currentDictIndex = 0;

/**
 * The same text as last time moves to the next dictionary; new text starts
 * the cycle again.
 */
function _getTranslationDictIndex(text: string, dicts: Dictionary[]) {
  if (lastTranslatedText != text) {
    currentDictIndex = 0;
  } else {
    currentDictIndex = (currentDictIndex + 1) % dicts.length;
  }
  lastTranslatedText = text;
  return currentDictIndex;
}
