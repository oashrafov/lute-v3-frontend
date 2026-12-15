import { useQuery } from "@tanstack/react-query";
import { buildSuggestionsList } from "#helpers/term";
import { MAX_TERM_SUGGESTIONS } from "#resources/constants";
import { query } from "#term/api/queries";

export function useParentTagsFieldOptionsQuery(
  search: string,
  termText: string,
  existingParents: string[],
  languageId?: number
) {
  const q = search.trim();
  const { data, isFetching } = useQuery({
    ...query.search(languageId ?? 0, q),
    enabled: languageId !== undefined && q !== "",
  });
  const suggestions = data
    ? buildSuggestionsList(data.filter((d) => d.text !== termText))
    : [];

  return {
    data: suggestions
      .slice(0, MAX_TERM_SUGGESTIONS)
      .filter((item) => item.suggestion.toLowerCase().includes(q.toLowerCase()))
      .filter((item) => !existingParents.includes(item.value))
      .map((item) => JSON.stringify({ ...item, option: item.suggestion })),
    isFetching,
  };
}
