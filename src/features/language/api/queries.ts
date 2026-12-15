import { queryOptions } from "@tanstack/react-query";
import { fetchClient, unwrap } from "#api/client";

export const query = {
  all: () => ["languages"],
  allDetails: () => [...query.all(), "detail"],
  allPresets: () => [...query.all(), "preset"],
  list: () =>
    queryOptions({
      queryKey: [...query.all(), "list"],
      queryFn: ({ signal }) =>
        unwrap(fetchClient.GET("/languages", { signal })),
    }),
  detail: (languageId: number) =>
    queryOptions({
      queryKey: [...query.allDetails(), languageId],
      queryFn: ({ signal }) =>
        unwrap(
          fetchClient.GET("/languages/{languageId}", {
            signal,
            params: { path: { languageId } },
          })
        ),
    }),
  /** Settings for a new language. */
  defaults: () =>
    queryOptions({
      queryKey: [...query.all(), "defaults"],
      queryFn: ({ signal }) =>
        unwrap(fetchClient.GET("/languages/defaults", { signal })),
      staleTime: Infinity,
    }),
  parsers: () =>
    queryOptions({
      queryKey: [...query.all(), "parsers"],
      queryFn: ({ signal }) =>
        unwrap(fetchClient.GET("/languages/parsers", { signal })),
      staleTime: Infinity,
    }),
  presets: () =>
    queryOptions({
      queryKey: [...query.allPresets()],
      queryFn: ({ signal }) =>
        unwrap(fetchClient.GET("/languages/presets", { signal })),
      staleTime: Infinity,
    }),
  preset: (name: string) =>
    queryOptions({
      queryKey: [...query.allPresets(), name],
      queryFn: ({ signal }) =>
        unwrap(
          fetchClient.GET("/languages/presets/{name}", {
            signal,
            params: { path: { name } },
          })
        ),
      staleTime: Infinity,
    }),
} as const;
