import { queryOptions } from "@tanstack/react-query";
import { fetchClient, unwrap } from "#api/client";
import { fetchVersions } from "#api/versions";

export const query = {
  /** Mutations that change it invalidate it. */
  appState: () =>
    queryOptions({
      queryKey: ["appState"],
      queryFn: ({ signal }) =>
        unwrap(fetchClient.GET("/app/state", { signal })),
      staleTime: Infinity,
    }),
  versions: () =>
    queryOptions({
      queryKey: ["apiVersions"],
      queryFn: ({ signal }) => fetchVersions(signal),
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
      queryFn: ({ signal }) => unwrap(fetchClient.GET("/settings", { signal })),
    }),
  shortcuts: () =>
    queryOptions({
      queryKey: ["shortcuts"],
      queryFn: ({ signal }) =>
        unwrap(fetchClient.GET("/shortcuts", { signal })),
    }),
  stats: () =>
    queryOptions({
      queryKey: ["stats"],
      queryFn: ({ signal }) => unwrap(fetchClient.GET("/stats", { signal })),
    }),
  backups: () =>
    queryOptions({
      queryKey: ["backups"],
      queryFn: ({ signal }) => unwrap(fetchClient.GET("/backups", { signal })),
    }),
} as const;
