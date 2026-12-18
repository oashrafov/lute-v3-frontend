import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { fetchClient, unwrap } from "#api/client";
import type { TermListQuery } from "#api/types";
import { MAX_TERM_SUGGESTIONS } from "#resources/constants";

export const query = {
  all: () => ["terms"],
  allList: () => [...query.all(), "list"],
  allDetails: () => [...query.all(), "detail"],
  allLookups: () => [...query.all(), "lookup"],
  allPopups: () => [...query.all(), "popup"],
  allReferences: () => [...query.all(), "references"],
  allSearches: () => [...query.all(), "search"],
  allTags: () => [...query.all(), "tags"],
  list: (params: TermListQuery = {}) =>
    queryOptions({
      queryKey: [...query.allList(), params],
      queryFn: ({ signal }) =>
        unwrap(
          fetchClient.GET("/terms", {
            signal,
            params: { query: params },
          })
        ),
      placeholderData: keepPreviousData,
    }),
  detail: (termId: number) =>
    queryOptions({
      queryKey: [...query.allDetails(), termId],
      queryFn: ({ signal }) =>
        unwrap(
          fetchClient.GET("/terms/{termId}", {
            signal,
            params: { path: { termId } },
          })
        ),
    }),
  /** The term with this text, or a new one (id null) if there is none. */
  lookup: (languageId: number, text: string) =>
    queryOptions({
      queryKey: [...query.allLookups(), languageId, text],
      queryFn: ({ signal }) =>
        unwrap(
          fetchClient.GET("/terms/lookup", {
            signal,
            params: { query: { languageId, text } },
          })
        ),
    }),
  popup: (termId: number) =>
    queryOptions({
      queryKey: [...query.allPopups(), termId],
      queryFn: ({ signal }) =>
        unwrap(
          fetchClient.GET("/terms/{termId}/popup", {
            signal,
            params: { path: { termId } },
          })
        ),
    }),
  /** Sentences that use the term or its inflections. */
  references: (languageId: number, text: string) =>
    queryOptions({
      queryKey: [...query.allReferences(), languageId, text],
      queryFn: ({ signal }) =>
        unwrap(
          fetchClient.GET("/terms/references", {
            signal,
            params: { query: { languageId, text } },
          })
        ),
    }),
  search: (languageId: number, q: string) =>
    queryOptions({
      queryKey: [...query.allSearches(), languageId, q],
      queryFn: ({ signal }) =>
        unwrap(
          fetchClient.GET("/terms/search", {
            signal,
            params: { query: { languageId, q, limit: MAX_TERM_SUGGESTIONS } },
          })
        ),
    }),
  tags: () =>
    queryOptions({
      queryKey: [...query.allTags()],
      queryFn: ({ signal }) =>
        unwrap(fetchClient.GET("/terms/tags", { signal })),
    }),
  tagSuggestions: () =>
    queryOptions({
      queryKey: [...query.allTags(), "suggestions"],
      queryFn: ({ signal }) =>
        unwrap(fetchClient.GET("/terms/tags/suggestions", { signal })),
    }),
  /** Not under all(), so saving a term doesn't search Bing again. */
  imageSearch: (text: string) =>
    queryOptions({
      queryKey: ["userimages", "search", text],
      queryFn: ({ signal }) =>
        unwrap(
          fetchClient.GET("/userimages/search", {
            signal,
            params: { query: { text } },
          })
        ),
      staleTime: Infinity,
      retry: false,
      meta: { errorNotification: false },
    }),
} as const;
