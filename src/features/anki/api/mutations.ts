import { $api } from "#api/client";
import { query } from "./queries";

/** A spec change shows in the list of specs and in their errors. */
const SPEC_DATA = [query.specs().queryKey, query.allSpecErrors()];

export const mutation = {
  /** Errors aren't notified: the form shows them on its fields. */
  useCreateSpec() {
    return $api.useMutation("post", "/anki/specs", {
      meta: { invalidates: SPEC_DATA, errorNotification: false },
    });
  },

  /** Errors aren't notified: the form shows them on its fields. */
  useUpdateSpec() {
    return $api.useMutation("patch", "/anki/specs/{specId}", {
      meta: { invalidates: SPEC_DATA, errorNotification: false },
    });
  },

  useDeleteSpec() {
    return $api.useMutation("delete", "/anki/specs/{specId}", {
      meta: { invalidates: SPEC_DATA },
    });
  },
} as const;
