import { useMutation, type QueryClient } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import { $api, fetchClient, multipart, unwrap } from "#api/client";
import { query as bookQuery } from "#book/api/queries";
import { query as languageQuery } from "#language/api/queries";
import type { TermImport, TermStatus } from "#api/types";
import type { StatusUpdate } from "#helpers/status";
import {
  termCreated,
  termDeleted,
  termsDeleted,
  termsImported,
  termUpdated,
} from "../resources/notifications";
import { query } from "./queries";

/**
 * A term change shows in term lists, details, popups and searches, in the
 * rendering and stats of book pages, and in the languages' term counts.
 */
const TERM_DATA = [
  query.all(),
  bookQuery.allPages(),
  bookQuery.allStats(),
  languageQuery.list().queryKey,
];

const TAG_DATA = [query.all()];

/**
 * After a delete, the same data except the term's own queries, which
 * forgetTerm drops, and the book pages: a GET of a page returns the deleted
 * term's words without a term id, so the reader updates its page with POST
 * /books/{bookId}/pages/{pageNum}/open instead.
 */
const DELETED_TERM_DATA = [
  query.allList(),
  query.allLookups(),
  query.allReferences(),
  query.allSearches(),
  query.allTags(),
  bookQuery.allStats(),
  languageQuery.list().queryKey,
];

/**
 * Drop a deleted term's queries and refetch the other terms' details and
 * popups, which can show it as a parent. Call it once nothing shows the term:
 * a component still showing it would refetch it and get a 404. Its queries
 * can't stay cached, because a new term can get the same id.
 */
export function forgetTerm(client: QueryClient, termId: number) {
  client.removeQueries({ queryKey: query.detail(termId).queryKey });
  client.removeQueries({ queryKey: query.popup(termId).queryKey });
  void client.invalidateQueries({ queryKey: query.allDetails() });
  void client.invalidateQueries({ queryKey: query.allPopups() });
}

export const mutation = {
  useCreateTerm() {
    return $api.useMutation("post", "/terms", {
      meta: { invalidates: TERM_DATA, successNotification: termCreated },
    });
  },

  useUpdateTerm() {
    return $api.useMutation("patch", "/terms/{termId}", {
      meta: { invalidates: TERM_DATA, successNotification: termUpdated },
    });
  },

  /** After success, call forgetTerm once nothing shows the term. */
  useDeleteTerm() {
    return $api.useMutation("delete", "/terms/{termId}", {
      meta: {
        invalidates: DELETED_TERM_DATA,
        successNotification: termDeleted,
      },
    });
  },

  useBulkDeleteTerms() {
    return $api.useMutation("post", "/terms/bulk-delete", {
      onSuccess(_data, { body }, _onMutateResult, context) {
        body.ids.forEach((termId) => forgetTerm(context.client, termId));
      },
      meta: {
        invalidates: DELETED_TERM_DATA,
        successNotification: termsDeleted,
      },
    });
  },

  /** Set the statuses of terms, e.g. from a keyboard shortcut. */
  useBulkUpdateStatus() {
    return useMutation({
      // One bulk update per status.
      mutationFn: (updates: StatusUpdate[]) => {
        const idsByStatus = new Map<TermStatus, number[]>();
        for (const { id, status } of updates) {
          idsByStatus.set(status, [...(idsByStatus.get(status) ?? []), id]);
        }
        return Promise.all(
          [...idsByStatus].map(([status, ids]) =>
            fetchClient.POST("/terms/bulk-update", {
              body: { ids, changes: { status } },
            })
          )
        );
      },
      meta: { invalidates: TERM_DATA, successNotification: termUpdated },
    });
  },

  useCreateTag() {
    return $api.useMutation("post", "/terms/tags", {
      meta: { invalidates: TAG_DATA, errorNotification: false },
    });
  },

  useUpdateTag() {
    return $api.useMutation("patch", "/terms/tags/{tagId}", {
      meta: { invalidates: TAG_DATA, errorNotification: false },
    });
  },

  useDeleteTag() {
    return $api.useMutation("delete", "/terms/tags/{tagId}", {
      meta: { invalidates: TAG_DATA },
    });
  },

  useImportTerms() {
    return useMutation({
      mutationFn: (body: TermImport) =>
        unwrap(
          fetchClient.POST("/terms/import", {
            body,
            bodySerializer: multipart,
          })
        ),
      onSuccess: (result) => notifications.show(termsImported(result)),
      meta: { invalidates: TERM_DATA, errorNotification: false },
    });
  },

  useUploadImage() {
    return useMutation({
      mutationFn: ({
        languageId,
        file,
        text,
      }: {
        languageId: number;
        file: Blob;
        text: string;
      }) =>
        unwrap(
          fetchClient.POST("/userimages/{languageId}", {
            params: { path: { languageId } },
            body: { file, text },
            bodySerializer: multipart,
          })
        ),
    });
  },

  useImportImage() {
    return $api.useMutation("post", "/userimages/{languageId}/import");
  },
} as const;
