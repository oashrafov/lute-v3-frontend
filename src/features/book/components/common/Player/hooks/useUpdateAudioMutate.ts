import { useCallback } from "react";
import { mutation } from "#book/api/mutations";

/**
 * Save the player's audio data. Bookmarks are saved with a book update, which
 * refetches the book so the player shows them. The position, saved over and
 * over while the audio plays, is saved without refetching anything.
 */
export function useUpdateAudioMutate() {
  const { mutate: updateBook } = mutation.useUpdateBook();
  const { mutate: savePosition } = mutation.useSaveAudioPosition();

  return useCallback(
    (bookId: number, bookmarks?: number[], position?: number) => {
      const params = { path: { bookId } };
      if (bookmarks !== undefined) {
        updateBook({ params, body: { audioBookmarks: bookmarks } });
      }
      if (position !== undefined) {
        savePosition({ params, body: { audioPosition: position } });
      }
    },
    [updateBook, savePosition]
  );
}
