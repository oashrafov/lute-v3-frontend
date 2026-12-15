import { useCallback, useMemo } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useRouteContext } from "@tanstack/react-router";
import { markTextitemsRange } from "#helpers/text";
import { setStatusForSelected, shiftStatusForSelected } from "#helpers/status";
import { handleMoveSelection } from "#helpers/interactions-desktop";
import { handleToggleHighlights } from "#helpers/page";
import { translateTextContent } from "#helpers/translation";
import { useActiveTermContext } from "#term/hooks/useActiveTermContext";
import { useBookContext } from "./useBookContext";
import { useView } from "./useView";
import { query } from "#settings/api/queries";
import { mutation } from "#term/api/mutations";
import { getHovered, getMarked } from "#helpers/text";
import { copyUnitText } from "#helpers/copy";
import type { TextitemElement } from "#resources/types";
import type { StatusUpdate } from "#helpers/status";

type TextResult = { text: string; textitems: TextitemElement[] };
type FnResult<T> = T | Promise<T>;

function withSelection<Args extends unknown[]>(
  fn: (selected: TextitemElement, ...args: Args) => FnResult<TextResult>,
  ...args: Args
) {
  return async () => {
    const selected = getMarked().concat(getHovered())[0];
    if (selected) {
      const { textitems } = await fn(selected, ...args);
      markTextitemsRange(textitems);
    }
  };
}

export function useShortcutCallbackMapping() {
  const { data } = useSuspenseQuery(query.shortcuts());
  const { themeForm } = useBookContext();
  const { textDirection } = useRouteContext({
    from: "/books/$bookId/pages/$pageNum/",
  });
  const { setView, toggleFocus } = useView();
  const { setActiveTerm, clearActiveTerm } = useActiveTermContext();
  const { mutate: updateStatuses } = mutation.useBulkUpdateStatus();

  const moveCursorToPrevItem = useCallback(
    (elementType: Parameters<typeof handleMoveSelection>[0]) => () => {
      const term = handleMoveSelection(elementType, -1, textDirection);
      if (term) {
        setActiveTerm(term);
      }
    },
    [setActiveTerm, textDirection]
  );

  const moveCursorToNextItem = useCallback(
    (elementType: Parameters<typeof handleMoveSelection>[0]) => () => {
      const term = handleMoveSelection(elementType, 1, textDirection);
      if (term) {
        setActiveTerm(term);
      }
    },
    [setActiveTerm, textDirection]
  );

  const withPost = useCallback(
    <Args extends number>(
      fn: (arg: Args) => StatusUpdate[] | undefined,
      arg: Args
    ) => {
      return () => {
        const data = fn(arg);
        // The bulk update needs at least one term.
        if (data?.length) {
          updateStatuses(data);
        }
      };
    },
    [updateStatuses]
  );

  // Shortcut ids to their actions.
  const actions: Record<string, () => void> = useMemo(
    () => ({
      hotkey_StartHover: () => {
        clearActiveTerm();
        themeForm.close();
      },
      hotkey_PrevWord: moveCursorToPrevItem("word"),
      hotkey_NextWord: moveCursorToNextItem("word"),
      hotkey_PrevUnknownWord: moveCursorToPrevItem("unknownWord"),
      hotkey_NextUnknownWord: moveCursorToNextItem("unknownWord"),
      hotkey_PrevSentence: moveCursorToPrevItem("sentenceStart"),
      hotkey_NextSentence: moveCursorToNextItem("sentenceStart"),
      hotkey_CopySentence: withSelection(copyUnitText, "sentence"),
      hotkey_CopyPara: withSelection(copyUnitText, "paragraph"),
      hotkey_CopyPage: withSelection(copyUnitText),
      hotkey_TranslateSentence: withSelection(translateTextContent, "sentence"),
      hotkey_TranslatePara: withSelection(translateTextContent, "paragraph"),
      hotkey_TranslatePage: withSelection(translateTextContent),

      hotkey_StatusUp: withPost(shiftStatusForSelected, 1),
      hotkey_StatusDown: withPost(shiftStatusForSelected, -1),

      hotkey_Status1: withPost(setStatusForSelected, 1),
      hotkey_Status2: withPost(setStatusForSelected, 2),
      hotkey_Status3: withPost(setStatusForSelected, 3),
      hotkey_Status4: withPost(setStatusForSelected, 4),
      hotkey_Status5: withPost(setStatusForSelected, 5),
      hotkey_StatusIgnore: withPost(setStatusForSelected, 98),
      hotkey_StatusWellKnown: withPost(setStatusForSelected, 99),
      hotkey_DeleteTerm: withPost(setStatusForSelected, 0),

      // hotkey_Bookmark: () => handleAddBookmark(book),
      hotkey_EditPage: () => {
        setView("edit");
        clearActiveTerm();
      },
      hotkey_NextTheme: () => {
        themeForm.toggle();
        clearActiveTerm();
      },
      hotkey_ToggleHighlight: handleToggleHighlights,
      hotkey_ToggleFocus: toggleFocus,
    }),
    [
      clearActiveTerm,
      setView,
      themeForm,
      toggleFocus,
      moveCursorToNextItem,
      moveCursorToPrevItem,
      withPost,
    ]
  );

  // The keys the user set, to their actions.
  return useMemo(
    () =>
      Object.fromEntries(
        data.flatMap(({ id, key }) =>
          key && actions[id] ? [[key, actions[id]]] : []
        )
      ),
    [data, actions]
  );
}
