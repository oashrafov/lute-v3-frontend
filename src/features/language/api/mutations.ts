import { $api } from "#api/client";
import { query as bookQuery } from "#book/api/queries";
import { query as settingsQuery } from "#settings/api/queries";
import { query as termQuery } from "#term/api/queries";
import {
  languageCreated,
  languageDeleted,
  languageUpdated,
} from "../resources/notifications";
import { query } from "./queries";

/**
 * A new language shows in the language lists and pickers, and its name is no
 * longer offered as a preset.
 */
const NEW_LANGUAGE_DATA = [
  settingsQuery.appState().queryKey,
  query.list().queryKey,
  query.allPresets(),
];

export const mutation = {
  /** Add a predefined language, with its sample books unless told not to. */
  useCreatePresetLanguage() {
    return $api.useMutation("post", "/languages/presets/{name}", {
      meta: { invalidates: [...NEW_LANGUAGE_DATA, bookQuery.allList()] },
    });
  },

  /**
   * Add a language with the given settings. Errors aren't notified: the form
   * shows them on its fields.
   */
  useCreateLanguage() {
    return $api.useMutation("post", "/languages", {
      onSuccess(language, _variables, _onMutateResult, context) {
        context.client.setQueryData(
          query.detail(language.id).queryKey,
          language
        );
      },
      meta: {
        invalidates: NEW_LANGUAGE_DATA,
        successNotification: languageCreated,
        errorNotification: false,
      },
    });
  },

  /**
   * Change a language's settings, which change how its books are parsed.
   * Errors aren't notified: the form shows them on its fields.
   */
  useUpdateLanguage() {
    return $api.useMutation("patch", "/languages/{languageId}", {
      onSuccess(language, _variables, _onMutateResult, context) {
        context.client.setQueryData(
          query.detail(language.id).queryKey,
          language
        );
      },
      meta: {
        invalidates: [...NEW_LANGUAGE_DATA, bookQuery.all(), termQuery.all()],
        successNotification: languageUpdated,
        errorNotification: false,
      },
    });
  },

  /** Delete a language with its books and terms. */
  useDeleteLanguage() {
    return $api.useMutation("delete", "/languages/{languageId}", {
      meta: {
        // Its books and terms are gone: drop their queries rather than
        // refetch them, which would get 404s.
        removes: [query.allDetails(), bookQuery.all(), termQuery.all()],
        invalidates: NEW_LANGUAGE_DATA,
        successNotification: languageDeleted,
      },
    });
  },
} as const;
