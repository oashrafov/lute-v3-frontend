import { useMutation, type QueryClient } from "@tanstack/react-query";
import { $api, fetchClient, multipart, unwrap } from "#api/client";
import type { BookCreate } from "#api/types";
import { query as settingsQuery } from "#settings/api/queries";
import { query as termQuery } from "#term/api/queries";
import { query } from "./queries";

/** Lists, details and app state (which knows whether any books exist). */
const BOOK_DATA = [
  query.allList(),
  query.allDetails(),
  settingsQuery.appState().queryKey,
];

const PAGE_EDIT_DATA = [query.allList(), query.allDetails(), query.allStats()];

/**
 * Not refetched: the page on screen may no longer exist, and the reader opens
 * the page it shows next anyway.
 */
function markPagesStale(client: QueryClient, bookId: number) {
  return client.invalidateQueries({
    queryKey: [...query.allPages(), bookId],
    refetchType: "none",
  });
}

export const mutation = {
  useCreateBook() {
    return useMutation({
      mutationFn: (body: BookCreate) =>
        unwrap(fetchClient.POST("/books", { body, bodySerializer: multipart })),
      meta: { invalidates: BOOK_DATA },
    });
  },

  /** Title, source, tags, shelf, or audio position and bookmarks. */
  useUpdateBook() {
    return $api.useMutation("patch", "/books/{bookId}", {
      meta: { invalidates: BOOK_DATA },
    });
  },

  /**
   * Save the audio position while it plays. The cached book is left alone, so
   * the player isn't moved back to the position it reports.
   */
  useSaveAudioPosition() {
    return $api.useMutation("patch", "/books/{bookId}", {
      meta: { errorNotification: false },
    });
  },

  useDeleteBook() {
    return $api.useMutation("delete", "/books/{bookId}", {
      meta: {
        invalidates: [query.allList(), settingsQuery.appState().queryKey],
      },
    });
  },

  useReplaceAudio() {
    return useMutation({
      mutationFn: ({
        bookId,
        audioFile,
      }: {
        bookId: number;
        audioFile: Blob;
      }) =>
        unwrap(
          fetchClient.PUT("/books/{bookId}/audio", {
            params: { path: { bookId } },
            body: { audioFile },
            bodySerializer: multipart,
          })
        ),
      meta: { invalidates: BOOK_DATA },
    });
  },

  useRemoveAudio() {
    return $api.useMutation("delete", "/books/{bookId}/audio", {
      meta: { invalidates: BOOK_DATA },
    });
  },

  /**
   * Start reading a page: it becomes the current page and its new words are
   * saved as unknown terms. The response is the page as it is now.
   */
  useOpenPage() {
    return $api.useMutation("post", "/books/{bookId}/pages/{pageNum}/open", {
      onSuccess(page, { params: { path } }, _onMutateResult, context) {
        context.client.setQueryData(
          query.page(path.bookId, path.pageNum).queryKey,
          page
        );
      },
      meta: { invalidates: [query.allList(), query.allDetails()] },
    });
  },

  useUpdatePage() {
    return $api.useMutation("patch", "/books/{bookId}/pages/{pageNum}", {
      onSuccess(page, { params: { path } }, _onMutateResult, context) {
        context.client.setQueryData(
          query.page(path.bookId, path.pageNum).queryKey,
          page
        );
      },
      meta: { invalidates: PAGE_EDIT_DATA },
    });
  },

  useAddPage() {
    return $api.useMutation("post", "/books/{bookId}/pages", {
      async onSuccess(page, { params: { path } }, _onMutateResult, context) {
        await markPagesStale(context.client, path.bookId);
        context.client.setQueryData(
          query.page(path.bookId, page.pageNum).queryKey,
          page
        );
      },
      meta: { invalidates: PAGE_EDIT_DATA },
    });
  },

  useDeletePage() {
    return $api.useMutation("delete", "/books/{bookId}/pages/{pageNum}", {
      onSuccess: (_data, { params: { path } }, _onMutateResult, context) =>
        markPagesStale(context.client, path.bookId),
      meta: { invalidates: PAGE_EDIT_DATA },
    });
  },

  useMarkPageRead() {
    return $api.useMutation("post", "/books/{bookId}/pages/{pageNum}/read", {
      meta: {
        invalidates: [
          query.allList(),
          query.allDetails(),
          query.allPages(),
          query.allStats(),
          termQuery.allList(),
          // The reading streak.
          settingsQuery.appState().queryKey,
          settingsQuery.stats().queryKey,
        ],
      },
    });
  },

  useImportUrl() {
    return $api.useMutation("post", "/books/import/url");
  },

  useImportFile() {
    return useMutation({
      mutationFn: (file: Blob) =>
        unwrap(
          fetchClient.POST("/books/import/file", {
            body: { file },
            bodySerializer: multipart,
          })
        ),
    });
  },
} as const;
