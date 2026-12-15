import { $api } from "#api/client";
import { query as bookQuery } from "#book/api/queries";
import { query as languageQuery } from "#language/api/queries";
import { query as termQuery } from "#term/api/queries";
import {
  backupCreated,
  demoDataCleared,
  demoDeactivated,
} from "#resources/notifications";
import { query } from "./queries";

export const mutation = {
  useClearDemoData() {
    return $api.useMutation("delete", "/demo", {
      meta: {
        // Every language, book and term is gone: drop their queries rather
        // than refetch them, which would get 404s, e.g. for a book's stats.
        removes: [bookQuery.all(), languageQuery.all(), termQuery.all()],
        invalidates: [[]],
        successNotification: demoDataCleared,
      },
    });
  },

  useDismissDemo() {
    return $api.useMutation("post", "/demo/dismiss", {
      meta: {
        invalidates: [query.appState().queryKey],
        successNotification: demoDeactivated,
      },
    });
  },

  useCreateBackup() {
    return $api.useMutation("post", "/backups", {
      meta: {
        invalidates: [query.backups().queryKey, query.settings().queryKey],
        successNotification: backupCreated,
      },
    });
  },

  /** Saves the given shortcuts' keys, in Lute's format. */
  useUpdateShortcuts() {
    return $api.useMutation("put", "/shortcuts", {
      meta: {
        invalidates: [query.shortcuts().queryKey],
      },
    });
  },
} as const;
