import { useRouteContext } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  defineHotkey,
  useHotkeys,
  type AppHotkeyId,
} from "@tanstack/react-hotkeys";
import { markTextitemsRange } from "#helpers/text";
import { setStatusForSelected, shiftStatusForSelected } from "#helpers/status";
import { handleMoveSelection } from "#helpers/interactions-desktop";
import { handleToggleHighlights } from "#helpers/page";
import { translateTextContent } from "#helpers/translation";
import { useActiveTermContext } from "#term/hooks/useActiveTermContext";
import { useBookContext } from "./useBookContext";
import { useView } from "./useView";
import { mutation } from "#term/api/mutations";
import { getHovered, getMarked, getSelectedTerms } from "#helpers/text";
import { useSendToAnki } from "#anki/hooks/useSendToAnki";
import { query as settingsQuery } from "#settings/api/queries";
import { copyUnitText } from "#helpers/copy";
import { appHotkeys } from "#settings/resources/appHotkeys";
import type { TextitemElement } from "#resources/types";
import type { StatusUpdate } from "#helpers/status";

type TextResult = { text: string; textitems: TextitemElement[] };
type FnResult<T> = T | Promise<T>;
type ItemType = Parameters<typeof handleMoveSelection>[0];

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

/** Registers the reading page's shortcuts, with the keys the user set. */
export function useReaderHotkeys() {
  const { themeForm } = useBookContext();
  const { textDirection } = useRouteContext({
    from: "/books/$bookId/pages/$pageNum/",
  });
  const { setView, toggleFocus } = useView();
  const { setActiveTerm, clearActiveTerm } = useActiveTermContext();
  const { mutate: updateStatuses } = mutation.useBulkUpdateStatus();
  const { mutate: sendToAnki } = useSendToAnki();
  const { data: settings } = useQuery(settingsQuery.settings());

  const moveCursor = (elementType: ItemType, direction: 1 | -1) => () => {
    const term = handleMoveSelection(elementType, direction, textDirection);
    if (term) {
      setActiveTerm(term);
    }
  };

  const withPost =
    <Arg extends number>(
      fn: (arg: Arg) => StatusUpdate[] | undefined,
      arg: Arg
    ) =>
    () => {
      const data = fn(arg);
      // The bulk update needs at least one term.
      if (data?.length) {
        updateStatuses(data);
      }
    };

  // Shortcut ids to their actions. Shortcuts without an action here aren't
  // implemented in the reader yet.
  const actions: Partial<Record<AppHotkeyId, () => void>> = {
    hotkey_StartHover: () => {
      clearActiveTerm();
      themeForm.close();
    },
    hotkey_PrevWord: moveCursor("word", -1),
    hotkey_NextWord: moveCursor("word", 1),
    hotkey_PrevUnknownWord: moveCursor("unknownWord", -1),
    hotkey_NextUnknownWord: moveCursor("unknownWord", 1),
    hotkey_PrevSentence: moveCursor("sentenceStart", -1),
    hotkey_NextSentence: moveCursor("sentenceStart", 1),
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
    ...(settings?.useAnkiconnect && {
      hotkey_PostTermsToAnki: () => {
        const terms = getSelectedTerms();
        if (terms.length) sendToAnki(terms);
      },
    }),
  };

  // The hook reads the latest callbacks and keys on every render.
  useHotkeys(
    Object.entries(actions).map(([id, callback]) =>
      defineHotkey({ hotkey: appHotkeys[id as AppHotkeyId], callback })
    )
  );
}
