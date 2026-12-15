import {
  MutationCache,
  QueryCache,
  QueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { notifications, type NotificationData } from "@mantine/notifications";
import { errorMessage } from "#resources/notifications";
import { ApiError, getErrorMessage } from "./errors";

interface MutationMeta extends Record<string, unknown> {
  /**
   * Queries to refetch after success, matched by prefix: `query.allList()`
   * matches every book list. The mutation settles once they have refetched.
   */
  invalidates?: QueryKey[];
  /** Queries to drop after success, because their data is gone. */
  removes?: QueryKey[];
  /** Shown after success. */
  successNotification?: NotificationData;
  /** False when the caller shows the error itself, e.g. next to form fields. */
  errorNotification?: boolean;
}

interface QueryMeta extends Record<string, unknown> {
  /** False to stay quiet when a background refetch fails. */
  errorNotification?: boolean;
}

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: MutationMeta;
    queryMeta: QueryMeta;
  }
}

function isClientError(error: unknown) {
  return error instanceof ApiError && error.status < 500;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      // A 4xx won't change by asking again.
      retry: (failureCount, error) => !isClientError(error) && failureCount < 2,
    },
  },
  queryCache: new QueryCache({
    onError(error, query) {
      // A failed first load reaches the route's error component. Only a failed
      // refetch of data that is already on screen needs a toast.
      if (query.state.data === undefined) return;
      if (query.meta?.errorNotification === false) return;
      notifications.show(errorMessage(getErrorMessage(error)));
    },
  }),
  mutationCache: new MutationCache({
    async onSuccess(_data, _variables, _onMutateResult, mutation, { client }) {
      const { invalidates, removes, successNotification } = mutation.meta ?? {};
      removes?.forEach((queryKey) => client.removeQueries({ queryKey }));
      await Promise.all(
        (invalidates ?? []).map((queryKey) =>
          client.invalidateQueries({ queryKey })
        )
      );
      if (successNotification) notifications.show(successNotification);
    },
    onError(error, _variables, _onMutateResult, mutation) {
      if (mutation.meta?.errorNotification === false) return;
      notifications.show(errorMessage(getErrorMessage(error)));
    },
  }),
});
