import { queryOptions } from "@tanstack/react-query";
import { fetchClient, unwrap } from "#api/client";

export const query = {
  /** Mutations that change it invalidate it. */
  appState: () =>
    queryOptions({
      queryKey: ["appState"],
      queryFn: ({ signal }) =>
        unwrap(fetchClient.GET("/app/state", { signal })),
      staleTime: Infinity,
    }),
  appInfo: () =>
    queryOptions({
      queryKey: ["appInfo"],
      queryFn: ({ signal }) => unwrap(fetchClient.GET("/appinfo", { signal })),
      staleTime: Infinity,
    }),
  settings: () =>
    queryOptions({
      queryKey: ["settings"],
      queryFn: ({ signal }) =>
        unwrap(fetchClient.GET("/settings/form", { signal })),
    }),
  shortcuts: () =>
    queryOptions({
      queryKey: ["shortcuts"],
      queryFn: ({ signal }) =>
        unwrap(fetchClient.GET("/shortcuts", { signal })),
    }),
  backups: () =>
    queryOptions({
      queryKey: ["backups"],
      queryFn: ({ signal }) => unwrap(fetchClient.GET("/backups", { signal })),
    }),
} as const;
