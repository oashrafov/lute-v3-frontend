export function getLookupURL(dictURL: string, term: string) {
  return dictURL.replace(/###|\[LUTE\]/, _getCleanTermString(term));
}

// Lute's one popup window for dictionary lookups.
let dictPopup: Window | null = null;

/** Open a lookup in the dictionary popup, reusing the popup if it's open. */
export function openDictPopup(url: string, inNewTab = false) {
  if (dictPopup && !dictPopup.closed) {
    dictPopup.location.href = url;
    dictPopup.focus();
    return;
  }
  const settings = inNewTab
    ? undefined
    : "width=800, height=600, scrollbars=yes, menubar=no, resizable=yes, status=no";
  dictPopup = window.open(url, "dictwin", settings);
}

export function closeDictPopup() {
  if (dictPopup && !dictPopup.closed) {
    dictPopup.close();
  }
  dictPopup = null;
}

function _getCleanTermString(term: string) {
  // Terms are saved with zero-width space between each token;
  // remove that for dict searches.
  const zeroWidthSpace = "\u200b";
  const sqlZWS = "%E2%80%8B";
  const cleanText = term.replaceAll(zeroWidthSpace, "").replace(/\s+/g, " ");
  const searchTerm = encodeURIComponent(cleanText).replaceAll(sqlZWS, "");

  return searchTerm;
}
