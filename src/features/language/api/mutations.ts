import { $api } from "#api/client";
import { query as bookQuery } from "#book/api/queries";
import { query as settingsQuery } from "#settings/api/queries";
import { query } from "./queries";

export const mutation = {
  /** Add a predefined language, with its sample books unless told not to. */
  useCreateLanguage() {
    return $api.useMutation("post", "/languages", {
      meta: {
        invalidates: [
          settingsQuery.appState().queryKey,
          query.list().queryKey,
          bookQuery.allList(),
        ],
      },
    });
  },
} as const;
