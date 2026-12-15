import type { TermMatch } from "#api/types";
import { TERM_SUGGESTION_STR_MAX_LEN } from "#resources/constants";

function _createSuggestionString(match: TermMatch) {
  let t = match.translation;

  if (t == "") {
    return match.text;
  }

  t = t.replaceAll("\n", "; ").replaceAll("\r", "");
  if (t.length >= TERM_SUGGESTION_STR_MAX_LEN) {
    t = t.substring(0, TERM_SUGGESTION_STR_MAX_LEN) + "...";
  }

  return `${match.text} (${t})`;
}

export function buildSuggestionsList(matches: TermMatch[]) {
  return matches.map((match) => ({
    value: match.text,
    suggestion: _createSuggestionString(match),
    status: match.status,
  }));
}
