import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { fetchClient, unwrap } from "#api/client";
import type { BookListQuery } from "#api/types";

export const query = {
  all: () => ["books"],
  allList: () => [...query.all(), "list"],
  allDetails: () => [...query.all(), "detail"],
  allStats: () => [...query.all(), "stats"],
  allPages: () => [...query.all(), "page"],
  list: (params: BookListQuery = {}) =>
    queryOptions({
      queryKey: [...query.allList(), params],
      queryFn: ({ signal }) =>
        unwrap(
          fetchClient.GET("/books", {
            signal,
            params: { query: params },
          })
        ),
      placeholderData: keepPreviousData,
    }),
  detail: (bookId: number) =>
    queryOptions({
      queryKey: [...query.allDetails(), bookId],
      queryFn: ({ signal }) =>
        unwrap(
          fetchClient.GET("/books/{bookId}", {
            signal,
            params: { path: { bookId } },
          })
        ),
    }),
  stats: (bookId: number) =>
    queryOptions({
      queryKey: [...query.allStats(), bookId],
      queryFn: ({ signal }) =>
        unwrap(
          fetchClient.GET("/books/{bookId}/stats", {
            signal,
            params: { path: { bookId } },
          })
        ),
    }),
  page: (bookId: number, pageNum: number) =>
    queryOptions({
      queryKey: [...query.allPages(), bookId, pageNum],
      queryFn: ({ signal }) =>
        unwrap(
          fetchClient.GET("/books/{bookId}/pages/{pageNum}", {
            signal,
            params: { path: { bookId, pageNum } },
          })
        ),
    }),
} as const;
