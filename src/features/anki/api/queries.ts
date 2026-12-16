import { queryOptions } from "@tanstack/react-query";
import { fetchClient, unwrap } from "#api/client";
import { getCollection, type AnkiCollection } from "./ankiConnect";

export const query = {
  all: () => ["anki"],
  allSpecErrors: () => [...query.all(), "specErrors"],
  specs: () =>
    queryOptions({
      queryKey: [...query.all(), "specs"],
      queryFn: ({ signal }) =>
        unwrap(fetchClient.GET("/anki/specs", { signal })),
    }),
  /** The decks and note types of the user's Anki, from AnkiConnect. */
  collection: (ankiconnectUrl: string) =>
    queryOptions({
      queryKey: [...query.all(), "collection", ankiconnectUrl],
      queryFn: () => getCollection(ankiconnectUrl),
      staleTime: 60_000,
      retry: false,
      // The page shows why AnkiConnect can't be reached.
      meta: { errorNotification: false },
    }),
  /** Errors of the active specs that don't match the user's Anki. */
  specErrors: (collection: AnkiCollection) =>
    queryOptions({
      queryKey: [...query.allSpecErrors(), collection],
      queryFn: ({ signal }) =>
        unwrap(
          fetchClient.POST("/anki/specs/validate", { signal, body: collection })
        ),
    }),
} as const;
