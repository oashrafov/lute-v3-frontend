import { defineAppHotkeys } from "@tanstack/react-hotkeys";

// Every Lute shortcut, whether or not the app has an action for it yet, so
// they can all be listed and rebound. The ids, descriptions and defaults
// mirror the backend's `lute/settings/hotkey_data.py`; the user's keys come
// from GET /shortcuts (see ShortcutsProvider).

const navigation = { group: "Navigation" };
const paging = { group: "Paging" };
const status = { group: "Update status" };
const translate = { group: "Translate" };
const copy = { group: "Copy" };
const misc = { group: "Misc" };

export const appHotkeys = defineAppHotkeys({
  hotkey_StartHover: {
    hotkey: "Escape",
    meta: { ...navigation, name: "Deselect all words" },
  },
  hotkey_PrevWord: {
    hotkey: "ArrowLeft",
    meta: { ...navigation, name: "Move to previous word" },
  },
  hotkey_NextWord: {
    hotkey: "ArrowRight",
    meta: { ...navigation, name: "Move to next word" },
  },
  hotkey_PrevUnknownWord: {
    hotkey: null,
    meta: { ...navigation, name: "Move to previous unknown word" },
  },
  hotkey_NextUnknownWord: {
    hotkey: null,
    meta: { ...navigation, name: "Move to next unknown word" },
  },
  hotkey_PrevSentence: {
    hotkey: null,
    meta: { ...navigation, name: "Move to previous sentence" },
  },
  hotkey_NextSentence: {
    hotkey: null,
    meta: { ...navigation, name: "Move to next sentence" },
  },

  hotkey_PreviousPage: {
    hotkey: null,
    meta: {
      ...paging,
      name: "Go to previous page, do not mark current page read",
    },
  },
  hotkey_NextPage: {
    hotkey: null,
    meta: { ...paging, name: "Go to next page, do not mark current page read" },
  },
  hotkey_MarkRead: {
    hotkey: null,
    meta: { ...paging, name: "Mark page as read, go to next page" },
  },
  hotkey_MarkReadWellKnown: {
    hotkey: null,
    meta: {
      ...paging,
      name: "Set remaining unknown words to Well Known, mark page as read, go to next page",
    },
  },

  hotkey_Status1: { hotkey: "1", meta: { ...status, name: "Set status to 1" } },
  hotkey_Status2: { hotkey: "2", meta: { ...status, name: "Set status to 2" } },
  hotkey_Status3: { hotkey: "3", meta: { ...status, name: "Set status to 3" } },
  hotkey_Status4: { hotkey: "4", meta: { ...status, name: "Set status to 4" } },
  hotkey_Status5: { hotkey: "5", meta: { ...status, name: "Set status to 5" } },
  hotkey_StatusIgnore: {
    hotkey: "I",
    meta: { ...status, name: "Set status to Ignore" },
  },
  hotkey_StatusWellKnown: {
    hotkey: "W",
    meta: { ...status, name: "Set status to Well Known" },
  },
  hotkey_StatusUp: {
    hotkey: "ArrowUp",
    meta: { ...status, name: "Bump the status up by 1" },
  },
  hotkey_StatusDown: {
    hotkey: "ArrowDown",
    meta: { ...status, name: "Bump that status down by 1" },
  },
  hotkey_DeleteTerm: {
    hotkey: null,
    meta: { ...status, name: "Delete term (set status to Unknown)" },
  },

  hotkey_TranslateSentence: {
    hotkey: "T",
    meta: { ...translate, name: "Translate the sentence of the current word" },
  },
  hotkey_TranslatePara: {
    hotkey: "Shift+T",
    meta: { ...translate, name: "Translate the paragraph of the current word" },
  },
  hotkey_TranslatePage: {
    hotkey: null,
    meta: { ...translate, name: "Translate the full page" },
  },

  hotkey_CopySentence: {
    hotkey: "C",
    meta: { ...copy, name: "Copy the sentence of the current word" },
  },
  hotkey_CopyPara: {
    hotkey: "Shift+C",
    meta: { ...copy, name: "Copy the paragraph of the current word" },
  },
  hotkey_CopyPage: {
    hotkey: null,
    meta: { ...copy, name: "Copy the full page" },
  },

  hotkey_PageTermList: {
    hotkey: null,
    meta: { ...misc, name: "Show the term listing for the current page" },
  },
  hotkey_Bookmark: {
    hotkey: "B",
    meta: { ...misc, name: "Bookmark the current page" },
  },
  hotkey_EditPage: {
    hotkey: null,
    meta: { ...misc, name: "Edit the current page" },
  },
  hotkey_NextTheme: {
    hotkey: "M",
    meta: { ...misc, name: "Change to the next theme" },
  },
  hotkey_ToggleHighlight: {
    hotkey: "H",
    meta: { ...misc, name: "Toggle highlights" },
  },
  hotkey_ToggleFocus: {
    hotkey: "F",
    meta: { ...misc, name: "Toggle focus mode" },
  },
  hotkey_SaveTerm: {
    hotkey: "Mod+Enter",
    meta: { ...misc, name: "Save term in term form" },
  },
  hotkey_PostTermsToAnki: {
    hotkey: null,
    meta: { ...misc, name: "Post selected terms to Anki" },
  },
});

declare module "@tanstack/react-hotkeys" {
  interface Register {
    appHotkeys: typeof appHotkeys;
  }
}
